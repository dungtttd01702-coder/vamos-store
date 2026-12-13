#!/usr/bin/env bash
set -e

echo "=== 1. Running Native VAMOS STORE Node.js Unit Tests ==="
node tests/test_validator.js
node tests/test_voucher_stock_unit.js

echo "=== 2. Running JUnit 5 + Mockito Unit Tests (01-UNIT-TESTING) ==="
(cd 01-UNIT-TESTING && mvn clean test)

echo "=== 3. Running Selenium Web UI Tests (02-SELENIUM-AUTOMATION) ==="
echo "Note: Ensure VAMOS STORE server is running on http://localhost:3000"
(cd 02-SELENIUM-AUTOMATION && mvn clean test -Dheadless=true)
