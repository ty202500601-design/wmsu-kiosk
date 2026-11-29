-- Backward-compatible Voucher System migration + sample seed vouchers
CREATE TABLE IF NOT EXISTS vouchers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(32) NOT NULL UNIQUE,
  description VARCHAR(255) NOT NULL DEFAULT '',
  discount_type ENUM('percent','fixed') NOT NULL,
  discount_value DECIMAL(8,2) NOT NULL,
  max_discount DECIMAL(8,2) NULL DEFAULT NULL,
  min_spend DECIMAL(8,2) NOT NULL DEFAULT 0.00,
  scope ENUM('all','vendor') NOT NULL DEFAULT 'all',
  vendor_id INT NULL DEFAULT NULL,
  starts_at DATETIME NULL DEFAULT NULL,
  expires_at DATETIME NULL DEFAULT NULL,
  usage_limit INT NULL DEFAULT NULL,
  per_customer_limit INT NOT NULL DEFAULT 1,
  per_customer_window ENUM('ever','daily') NOT NULL DEFAULT 'ever',
  used_count INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_by INT NULL DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_vouchers_active_exp (is_active, expires_at),
  INDEX idx_vouchers_vendor (vendor_id),
  CONSTRAINT fk_vouchers_vendor FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE CASCADE,
  CONSTRAINT fk_vouchers_creator FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS voucher_redemptions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  voucher_id INT NOT NULL,
  order_id INT NOT NULL,
  customer_name VARCHAR(100) NOT NULL DEFAULT '',
  device_id VARCHAR(64) NOT NULL DEFAULT '',
  discount_amount DECIMAL(8,2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_vr_voucher_created (voucher_id, created_at),
  INDEX idx_vr_voucher_device (voucher_id, device_id),
  INDEX idx_vr_voucher_cname (voucher_id, customer_name),
  CONSTRAINT fk_vr_voucher FOREIGN KEY (voucher_id) REFERENCES vouchers(id) ON DELETE CASCADE,
  CONSTRAINT fk_vr_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS voucher_id INT NULL DEFAULT NULL AFTER payment_status,
  ADD COLUMN IF NOT EXISTS voucher_code VARCHAR(32) NULL DEFAULT NULL AFTER voucher_id,
  ADD COLUMN IF NOT EXISTS discount_amount DECIMAL(8,2) NOT NULL DEFAULT 0.00 AFTER subtotal,
  ADD COLUMN IF NOT EXISTS discount_total DECIMAL(8,2) NOT NULL DEFAULT 0.00 AFTER discount_amount;

ALTER TABLE payments
  ADD COLUMN IF NOT EXISTS discount_amount DECIMAL(8,2) NOT NULL DEFAULT 0.00 AFTER amount;

-- Seed sample vouchers (idempotent via ON DUPLICATE KEY UPDATE)
INSERT INTO vouchers (
  code, description, discount_type, discount_value, max_discount, min_spend,
  scope, vendor_id, starts_at, expires_at, usage_limit,
  per_customer_limit, per_customer_window, used_count, is_active, created_by
) VALUES
  (
    'WELCOME10',
    '10% off across all stalls (up to ₱30, min spend ₱50)',
    'percent', 10.00, 30.00, 50.00,
    'all', NULL, DATE_SUB(NOW(), INTERVAL 1 HOUR), DATE_ADD(NOW(), INTERVAL 30 DAY), NULL,
    1, 'ever', 0, 1, 1
  ),
  (
    'SAVE20',
    '₱20 off campus-wide orders of ₱100 or more',
    'fixed', 20.00, NULL, 100.00,
    'all', NULL, DATE_SUB(NOW(), INTERVAL 1 HOUR), DATE_ADD(NOW(), INTERVAL 60 DAY), 200,
    1, 'ever', 0, 1, 1
  ),
  (
    'AGA15',
    '15% off at Aga''s Campus Bite (no minimum spend)',
    'percent', 15.00, NULL, 0.00,
    'vendor', 1, DATE_SUB(NOW(), INTERVAL 1 HOUR), DATE_ADD(NOW(), INTERVAL 30 DAY), NULL,
    1, 'ever', 0, 1, 2
  ),
  (
    'DRINKS5',
    '₱5 off orders of ₱25 or more (1 use per customer per day)',
    'fixed', 5.00, NULL, 25.00,
    'all', NULL, DATE_SUB(NOW(), INTERVAL 1 HOUR), DATE_ADD(NOW(), INTERVAL 30 DAY), NULL,
    1, 'daily', 0, 1, 1
  ),
  (
    'EXPIRED01',
    'Expired test promo (10% off)',
    'percent', 10.00, 25.00, 0.00,
    'all', NULL, DATE_SUB(NOW(), INTERVAL 30 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY), 100,
    1, 'ever', 0, 1, 1
  ),
  (
    'OFF00',
    'Inactive test promo (₱15 off)',
    'fixed', 15.00, NULL, 0.00,
    'all', NULL, DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_ADD(NOW(), INTERVAL 30 DAY), 100,
    1, 'ever', 0, 0, 1
  )
ON DUPLICATE KEY UPDATE
  description = VALUES(description),
  discount_type = VALUES(discount_type),
  discount_value = VALUES(discount_value),
  max_discount = VALUES(max_discount),
  min_spend = VALUES(min_spend),
  scope = VALUES(scope),
  vendor_id = VALUES(vendor_id),
  starts_at = VALUES(starts_at),
  expires_at = VALUES(expires_at),
  usage_limit = VALUES(usage_limit),
  per_customer_limit = VALUES(per_customer_limit),
  per_customer_window = VALUES(per_customer_window),
  is_active = VALUES(is_active);
