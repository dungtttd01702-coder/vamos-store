const orderService = require('../services/order.service');
const sepayService = require('../services/sepay.service');
const { query } = require('../config/database');
const { isValidFullName, isValidPhone } = require('../utils/validator');
const { voucherLimiter } = require('../middlewares/rateLimit.middleware');

class CheckoutController {
  /**
   * Display Checkout Form
   */
  async getCheckout(req, res, next) {
    try {
      const user = req.session?.user;
      if (!user) {
        return res.redirect('/auth/login?returnUrl=/checkout');
      }

      // Fetch cart items
      const cartRes = await query(`
        SELECT 
          ci.id AS cart_item_id, ci.quantity,
          p.name AS product_name, p.slug AS product_slug,
          COALESCE(p.sale_price, p.base_price) AS unit_price,
          (COALESCE(p.sale_price, p.base_price) * ci.quantity) AS line_total,
          s.size_name,
          c.color_name,
          (SELECT TOP 1 image_url FROM product_images WHERE product_id = p.id ORDER BY is_primary DESC, display_order ASC) AS image_url
        FROM cart_items ci
        JOIN carts ct ON ci.cart_id = ct.id
        JOIN product_variants pv ON ci.variant_id = pv.id
        JOIN products p ON pv.product_id = p.id
        JOIN sizes s ON pv.size_id = s.id
        JOIN colors c ON pv.color_id = c.id
        WHERE ct.user_id = @userId
      `, { userId: user.id });

      const items = cartRes.recordset;
      if (!items || items.length === 0) {
        return res.redirect('/cart');
      }

      const subtotal = items.reduce((sum, item) => sum + Number(item.line_total), 0);
      const shippingFee = subtotal >= 500000 ? 0 : 30000;
      const totalAmount = subtotal + shippingFee;

      // Fetch saved addresses if any
      const addrRes = await query(`
        SELECT * FROM addresses WHERE user_id = @userId ORDER BY is_default DESC, id DESC
      `, { userId: user.id });

      const addresses = addrRes.recordset;
      const defaultAddr = addresses.find(a => a.is_default) || (addresses.length > 0 ? addresses[0] : null);

      res.render('pages/checkout/index', {
        title: 'Thanh Toán Đơn Hàng | VAMOS STORE',
        items,
        subtotal,
        shippingFee,
        totalAmount,
        addresses,
        defaultAddr,
        formData: {
          recipientName: defaultAddr ? defaultAddr.recipient_name : (user.full_name || ''),
          recipientPhone: defaultAddr ? (defaultAddr.phone || defaultAddr.phone_number) : (user.phone || ''),
          deliveryAddress: defaultAddr ? `${defaultAddr.detail_address || defaultAddr.address_line}, ${defaultAddr.ward}, ${defaultAddr.district}, ${defaultAddr.province}` : '',
          paymentMethod: 'COD',
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Process COD Order
   */
  async postCheckout(req, res, next) {
    try {
      const user = req.session?.user;
      if (!user) {
        return res.redirect('/auth/login?returnUrl=/checkout');
      }

      const {
        recipient_name,
        recipient_phone,
        province,
        district,
        ward,
        address_line,
        detail_address,
        full_address,
        customer_note,
        voucher_code,
        payment_method,
      } = req.body;

      const paymentMethod = payment_method ? String(payment_method).trim().toUpperCase() : 'COD';
      if (!['COD', 'BANK_TRANSFER'].includes(paymentMethod)) {
        throw new Error('Phương thức thanh toán không hợp lệ. Vui lòng chọn COD hoặc chuyển khoản ngân hàng.');
      }

      // Construct address
      let deliveryAddress = full_address ? full_address.trim() : '';
      const specificLine = detail_address || address_line;
      if (!deliveryAddress && specificLine) {
        deliveryAddress = [specificLine, ward, district, province].filter(Boolean).join(', ');
      }

      if (!recipient_name || !recipient_phone || !deliveryAddress) {
        throw new Error('Vui lòng điền đầy đủ họ tên, số điện thoại và địa chỉ giao hàng.');
      }

      if (!isValidFullName(recipient_name)) {
        throw new Error('Họ và tên người nhận phải có độ dài từ 2 đến 100 ký tự.');
      }

      if (!isValidPhone(recipient_phone)) {
        throw new Error('Số điện thoại người nhận không đúng định dạng di động Việt Nam (gồm 10 số, bắt đầu bằng 03, 05, 07, 08, 09).');
      }

      // Rate limit check for voucher brute-force protection
      const clientKey = `${req.ip || '127.0.0.1'}_${user.id}`;
      const codeTrimmed = voucher_code ? voucher_code.trim() : null;
      if (codeTrimmed && voucherLimiter.isLimited(clientKey)) {
        throw new Error('Bạn đã thử áp dụng mã giảm giá không hợp lệ quá nhiều lần. Vui lòng đợi 1 phút trước khi thử lại.');
      }

      // Execute transaction
      const order = await orderService.createOrder({
        userId: user.id,
        recipientName: recipient_name.trim(),
        recipientPhone: recipient_phone.trim(),
        deliveryAddress: deliveryAddress.trim(),
        customerNote: customer_note ? customer_note.trim() : '',
        voucherCode: codeTrimmed,
        paymentMethod,
      });

      // Clear session cart count & reset rate limiter on success
      if (codeTrimmed) {
        voucherLimiter.reset(clientKey);
      }
      req.session.cartCount = 0;

      if (order.paymentMethod === 'BANK_TRANSFER') {
        return res.redirect(`/checkout/payment/${order.id}`);
      }
      return res.redirect(`/checkout/success/${order.id}`);
    } catch (error) {
      if (req.body?.voucher_code && error.message && error.message.includes('Mã giảm giá')) {
        const clientKey = `${req.ip || '127.0.0.1'}_${req.session?.user?.id || 'guest'}`;
        voucherLimiter.recordAttempt(clientKey);
      }
      try {
        const user = req.session?.user;
        const cartRes = await query(`
          SELECT 
            ci.id AS cart_item_id, ci.quantity,
            p.name AS product_name, p.slug AS product_slug,
            COALESCE(p.sale_price, p.base_price) AS unit_price,
            (COALESCE(p.sale_price, p.base_price) * ci.quantity) AS line_total,
            s.size_name,
            c.color_name,
            (SELECT TOP 1 image_url FROM product_images WHERE product_id = p.id ORDER BY is_primary DESC, display_order ASC) AS image_url
          FROM cart_items ci
          JOIN carts ct ON ci.cart_id = ct.id
          JOIN product_variants pv ON ci.variant_id = pv.id
          JOIN products p ON pv.product_id = p.id
          JOIN sizes s ON pv.size_id = s.id
          JOIN colors c ON pv.color_id = c.id
          WHERE ct.user_id = @userId
        `, { userId: user ? user.id : 0 });

        const items = cartRes.recordset || [];
        const subtotal = items.reduce((sum, item) => sum + Number(item.line_total), 0);
        const shippingFee = subtotal >= 500000 ? 0 : 30000;
        const totalAmount = subtotal + shippingFee;

        const addrRes = await query(`
          SELECT * FROM addresses WHERE user_id = @userId ORDER BY is_default DESC, id DESC
        `, { userId: user ? user.id : 0 });
        const addresses = addrRes.recordset || [];

        return res.render('pages/checkout/index', {
          title: 'Thanh Toán Đơn Hàng | VAMOS STORE',
          items,
          subtotal,
          shippingFee,
          totalAmount,
          addresses,
          error_msg: error.message || 'Đã có lỗi xảy ra trong quá trình xử lý đơn hàng.',
          formData: {
            recipientName: req.body?.recipient_name || '',
            recipientPhone: req.body?.recipient_phone || '',
            deliveryAddress: req.body?.full_address || req.body?.detail_address || '',
            voucherCode: req.body?.voucher_code || '',
            customerNote: req.body?.customer_note || '',
            paymentMethod: req.body?.payment_method === 'BANK_TRANSFER' ? 'BANK_TRANSFER' : 'COD',
          },
        });
      } catch (innerErr) {
        next(error);
      }
    }
  }

  /**
   * Read-only Voucher Preview at Checkout (AJAX JSON, never consumes voucher)
   * POST /checkout/apply-voucher
   */
  async postApplyVoucher(req, res) {
    try {
      const user = req.session?.user;
      if (!user) {
        return res.status(401).json({ success: false, message: 'Vui lòng đăng nhập để áp dụng voucher.' });
      }

      const rawCode = req.body?.voucher_code;
      const codeTrimmed = typeof rawCode === 'string' ? rawCode.trim() : '';
      if (!codeTrimmed) {
        return res.status(400).json({ success: false, message: 'Vui lòng nhập mã voucher muốn áp dụng.' });
      }

      const clientKey = `${req.ip || '127.0.0.1'}_${user.id}`;
      if (voucherLimiter.isLimited(clientKey)) {
        return res.status(429).json({
          success: false,
          message: 'Bạn đã thử áp dụng mã giảm giá không hợp lệ quá nhiều lần. Vui lòng đợi 1 phút trước khi thử lại.',
        });
      }

      const preview = await orderService.previewCheckoutVoucher({
        userId: user.id,
        voucherCode: codeTrimmed,
      });

      voucherLimiter.reset(clientKey);

      const message =
        preview.discountType === 'free_shipping'
          ? `Áp dụng thành công mã "${preview.voucherCode}". Giảm ${preview.shippingDiscountAmount.toLocaleString('vi-VN')} đ phí vận chuyển.`
          : `Áp dụng thành công mã "${preview.voucherCode}". Giảm ${preview.discountAmount.toLocaleString('vi-VN')} đ tiền hàng.`;

      return res.json({
        success: true,
        message,
        data: preview,
      });
    } catch (error) {
      if (error.message && error.message.includes('Mã giảm giá')) {
        const clientKey = `${req.ip || '127.0.0.1'}_${req.session?.user?.id || 'guest'}`;
        voucherLimiter.recordAttempt(clientKey);
      }
      return res.status(400).json({
        success: false,
        message: error.message || 'Không thể áp dụng mã voucher này.',
      });
    }
  }

  /**
   * Bank Transfer (SePay VietQR) Payment Page
   * GET /checkout/payment/:orderId
   */
  async getPayment(req, res, next) {
    try {
      const user = req.session?.user;
      const orderId = Number.parseInt(req.params.orderId, 10);
      if (!Number.isInteger(orderId) || orderId <= 0) {
        const err = new Error('Không tìm thấy thông tin đơn hàng này.');
        err.status = 404;
        return next(err);
      }

      const order = await orderService.getOrderDetails(orderId, user ? user.id : null);
      if (!order) {
        const err = new Error('Không tìm thấy thông tin đơn hàng này.');
        err.status = 404;
        return next(err);
      }

      if (order.payment_method !== 'BANK_TRANSFER') {
        return res.redirect(`/checkout/success/${order.id}`);
      }

      const nowRes = await query('SELECT SYSUTCDATETIME() AS db_now');
      const dbNow = nowRes.recordset[0]?.db_now || new Date();
      const payment = sepayService.buildPaymentInstructions(order, dbNow);
      return res.render('pages/checkout/payment', {
        title: `Thanh Toán Chuyển Khoản - #${order.order_code} | VAMOS STORE`,
        order,
        payment,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Read-only Payment Status Polling API (owner-only)
   * GET /checkout/payment/:orderId/status
   */
  async getPaymentStatus(req, res) {
    try {
      const user = req.session?.user;
      if (!user) {
        return res.status(401).json({ success: false, message: 'Vui lòng đăng nhập để kiểm tra trạng thái thanh toán.' });
      }

      const orderId = Number.parseInt(req.params.orderId, 10);
      if (!Number.isInteger(orderId) || orderId <= 0) {
        return res.status(400).json({ success: false, message: 'Mã đơn hàng không hợp lệ.' });
      }

      const status = await sepayService.getPaymentStatus(orderId, user.id);
      if (!status) {
        return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng.' });
      }

      res.set('Cache-Control', 'no-store');
      return res.json({ success: true, data: status });
    } catch (error) {
      return res.status(500).json({ success: false, message: 'Không thể kiểm tra trạng thái thanh toán lúc này.' });
    }
  }

  /**
   * Order Success Confirmation Page
   */
  async getSuccess(req, res, next) {
    try {
      const user = req.session?.user;
      const { orderId } = req.params;

      const order = await orderService.getOrderDetails(Number.parseInt(orderId, 10), user ? user.id : null);
      if (!order) {
        const err = new Error('Không tìm thấy thông tin đơn hàng này.');
        err.status = 404;
        return next(err);
      }

      res.render('pages/checkout/success', {
        title: `Đặt Hàng Thành Công - #${order.order_code} | VAMOS STORE`,
        order,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new CheckoutController();

