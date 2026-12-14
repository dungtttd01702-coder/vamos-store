-- Migration 010: SePay Bank Transfer (BANK_TRANSFER) Payment Support
-- Engine: Microsoft SQL Server (T-SQL)
-- Non-destructive & Idempotent:
--   1. Extends orders.payment_method CHECK to allow 'BANK_TRANSFER' (COD preserved)
--   2. Adds orders.payment_code NVARCHAR(32) NULL + filtered UNIQUE index (one code -> one order)
--   3. Adds consistency CHECK: BANK_TRANSFER orders must carry a payment_code
--   4. Creates sepay_transactions ledger (idempotency by sepay_transaction_id, reconciliation of unmatched rows)
--   5. Existing COD orders are untouched (payment_code stays NULL)
--
-- Rollback guidance (ONLY if no BANK_TRANSFER orders and no sepay_transactions rows exist,
-- otherwise archive financial history first — NEVER drop payment history in production):
--   1. Back up orders and sepay_transactions.
--   2. Inspect: SELECT COUNT(*) FROM orders WHERE payment_method = 'BANK_TRANSFER';
--               SELECT COUNT(*) FROM sepay_transactions;
--   3. If both are 0: DROP TABLE sepay_transactions; drop chk_orders_payment_code_required,
--      uq_orders_payment_code, column orders.payment_code, and replace chk_orders_payment_method
--      with CHECK (payment_method IN ('COD')).

-- ====================================================================
-- 1. MỞ RỘNG CHECK CONSTRAINT CHO ORDERS.PAYMENT_METHOD
-- ====================================================================
IF NOT EXISTS (
    SELECT 1
    FROM sys.check_constraints
    WHERE parent_object_id = OBJECT_ID('orders')
      AND name = 'chk_orders_payment_method'
      AND definition LIKE '%BANK_TRANSFER%'
)
BEGIN
    DECLARE @dropPayMethodCheckSql NVARCHAR(MAX) = N'';
    SELECT @dropPayMethodCheckSql = @dropPayMethodCheckSql +
        N'ALTER TABLE orders DROP CONSTRAINT [' + REPLACE(cc.name, N']', N']]') + N'];' + CHAR(10)
    FROM sys.check_constraints cc
    WHERE cc.parent_object_id = OBJECT_ID('orders')
      AND cc.definition LIKE '%payment_method%';

    IF LEN(@dropPayMethodCheckSql) > 0
    BEGIN
        EXEC sp_executesql @dropPayMethodCheckSql;
    END

    ALTER TABLE orders
    ADD CONSTRAINT chk_orders_payment_method
        CHECK (payment_method IN ('COD', 'BANK_TRANSFER'));
END
GO

-- ====================================================================
-- 2. BỔ SUNG CỘT ORDERS.PAYMENT_CODE (NULL CHO ĐƠN COD / ĐƠN CŨ)
-- ====================================================================
IF COL_LENGTH('orders', 'payment_code') IS NULL
BEGIN
    ALTER TABLE orders ADD payment_code NVARCHAR(32) NULL;
END
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE name = 'uq_orders_payment_code' AND object_id = OBJECT_ID('orders')
)
BEGIN
    CREATE UNIQUE NONCLUSTERED INDEX uq_orders_payment_code
    ON orders (payment_code)
    WHERE payment_code IS NOT NULL;
END
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.check_constraints
    WHERE name = 'chk_orders_payment_code_required'
      AND parent_object_id = OBJECT_ID('orders')
)
BEGIN
    ALTER TABLE orders
    ADD CONSTRAINT chk_orders_payment_code_required
        CHECK (payment_method <> 'BANK_TRANSFER' OR payment_code IS NOT NULL);
END
GO

-- ====================================================================
-- 3. BẢNG sepay_transactions: Sổ đối soát giao dịch webhook SePay
-- ====================================================================
IF OBJECT_ID('sepay_transactions', 'U') IS NULL
BEGIN
    CREATE TABLE sepay_transactions (
        id INT IDENTITY(1,1) PRIMARY KEY,
        sepay_transaction_id BIGINT NOT NULL,
        order_id INT NULL,
        gateway NVARCHAR(100) NULL,
        account_number NVARCHAR(50) NULL,
        payment_code NVARCHAR(64) NULL,
        transfer_type NVARCHAR(10) NULL,
        transfer_amount DECIMAL(15, 0) NULL,
        reference_code NVARCHAR(100) NULL,
        transaction_date DATETIME2 NULL,
        raw_payload NVARCHAR(MAX) NOT NULL,
        processing_status NVARCHAR(20) NOT NULL,
        rejection_reason NVARCHAR(255) NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT uq_sepay_transactions_txn_id UNIQUE (sepay_transaction_id),
        CONSTRAINT chk_sepay_transactions_status CHECK (processing_status IN ('PROCESSED', 'REJECTED', 'IGNORED')),
        CONSTRAINT fk_sepay_transactions_order FOREIGN KEY (order_id) REFERENCES orders(id)
    );
END
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE name = 'ix_sepay_transactions_order' AND object_id = OBJECT_ID('sepay_transactions')
)
BEGIN
    CREATE NONCLUSTERED INDEX ix_sepay_transactions_order
    ON sepay_transactions (order_id);
END
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE name = 'ix_sepay_transactions_payment_code' AND object_id = OBJECT_ID('sepay_transactions')
)
BEGIN
    CREATE NONCLUSTERED INDEX ix_sepay_transactions_payment_code
    ON sepay_transactions (payment_code);
END
GO

-- Chốt cứng ở tầng DB: mỗi đơn hàng chỉ có tối đa 1 giao dịch SePay được xác nhận (PROCESSED)
IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE name = 'uq_sepay_transactions_order_processed' AND object_id = OBJECT_ID('sepay_transactions')
)
BEGIN
    CREATE UNIQUE NONCLUSTERED INDEX uq_sepay_transactions_order_processed
    ON sepay_transactions (order_id)
    WHERE processing_status = 'PROCESSED';
END
GO
