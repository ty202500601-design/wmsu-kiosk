-- Idempotent autocommit menu migration for "Crimson Snack Stop" (DB vendors.name = 'Practice Vendor', id = 7)
-- Plain one-statement-per-item INSERT ... SELECT (no transaction wrapper, no session @variables).
-- Safe to run multiple times: skips category/items if already present (case-insensitive).

SET NAMES utf8mb4;

-- 1. Create stall-scoped "Noodles" category for Crimson Snack Stop if none exists yet
INSERT INTO categories (vendor_id, name, icon)
SELECT v.id, 'Noodles', _utf8mb4 0xF09F8D9C
FROM vendors v
WHERE LOWER(v.name) IN ('crimson snack stop', 'practice vendor')
  AND NOT EXISTS (
    SELECT 1 FROM categories c
    WHERE (c.vendor_id = v.id OR c.vendor_id IS NULL)
      AND LOWER(c.name) = 'noodles'
  )
LIMIT 1;

-- 2. Snacks (10 items)
INSERT INTO foods (vendor_id, category_id, name, description, price, image_path, thumb_path, stock_qty, is_available)
SELECT v.id, c.id, 'Fishball (10 pcs)', 'Fried fishballs with sweet or spicy sauce.', 20.00, NULL, NULL, NULL, 1
FROM vendors v
JOIN categories c ON (c.vendor_id = v.id OR c.vendor_id IS NULL) AND LOWER(c.name) = 'snacks'
WHERE LOWER(v.name) IN ('crimson snack stop', 'practice vendor')
  AND NOT EXISTS (
    SELECT 1 FROM foods f WHERE f.vendor_id = v.id AND LOWER(f.name) = LOWER('Fishball (10 pcs)')
  )
LIMIT 1;

INSERT INTO foods (vendor_id, category_id, name, description, price, image_path, thumb_path, stock_qty, is_available)
SELECT v.id, c.id, 'Kwek-Kwek (5 pcs)', 'Orange-battered quail eggs with vinegar dip.', 25.00, NULL, NULL, NULL, 1
FROM vendors v
JOIN categories c ON (c.vendor_id = v.id OR c.vendor_id IS NULL) AND LOWER(c.name) = 'snacks'
WHERE LOWER(v.name) IN ('crimson snack stop', 'practice vendor')
  AND NOT EXISTS (
    SELECT 1 FROM foods f WHERE f.vendor_id = v.id AND LOWER(f.name) = LOWER('Kwek-Kwek (5 pcs)')
  )
LIMIT 1;

INSERT INTO foods (vendor_id, category_id, name, description, price, image_path, thumb_path, stock_qty, is_available)
SELECT v.id, c.id, 'Siomai (4 pcs)', 'Steamed pork siomai with chili-soy sauce.', 30.00, NULL, NULL, NULL, 1
FROM vendors v
JOIN categories c ON (c.vendor_id = v.id OR c.vendor_id IS NULL) AND LOWER(c.name) = 'snacks'
WHERE LOWER(v.name) IN ('crimson snack stop', 'practice vendor')
  AND NOT EXISTS (
    SELECT 1 FROM foods f WHERE f.vendor_id = v.id AND LOWER(f.name) = LOWER('Siomai (4 pcs)')
  )
LIMIT 1;

INSERT INTO foods (vendor_id, category_id, name, description, price, image_path, thumb_path, stock_qty, is_available)
SELECT v.id, c.id, 'Lumpiang Shanghai (6 pcs)', 'Crispy pork spring rolls with sweet chili sauce.', 35.00, NULL, NULL, NULL, 1
FROM vendors v
JOIN categories c ON (c.vendor_id = v.id OR c.vendor_id IS NULL) AND LOWER(c.name) = 'snacks'
WHERE LOWER(v.name) IN ('crimson snack stop', 'practice vendor')
  AND NOT EXISTS (
    SELECT 1 FROM foods f WHERE f.vendor_id = v.id AND LOWER(f.name) = LOWER('Lumpiang Shanghai (6 pcs)')
  )
LIMIT 1;

INSERT INTO foods (vendor_id, category_id, name, description, price, image_path, thumb_path, stock_qty, is_available)
SELECT v.id, c.id, 'Chicken Skewers (2 sticks)', 'Grilled marinated chicken.', 40.00, NULL, NULL, NULL, 1
FROM vendors v
JOIN categories c ON (c.vendor_id = v.id OR c.vendor_id IS NULL) AND LOWER(c.name) = 'snacks'
WHERE LOWER(v.name) IN ('crimson snack stop', 'practice vendor')
  AND NOT EXISTS (
    SELECT 1 FROM foods f WHERE f.vendor_id = v.id AND LOWER(f.name) = LOWER('Chicken Skewers (2 sticks)')
  )
LIMIT 1;

INSERT INTO foods (vendor_id, category_id, name, description, price, image_path, thumb_path, stock_qty, is_available)
SELECT v.id, c.id, 'Cheese Sticks (5 pcs)', 'Fried cheese rolls.', 25.00, NULL, NULL, NULL, 1
FROM vendors v
JOIN categories c ON (c.vendor_id = v.id OR c.vendor_id IS NULL) AND LOWER(c.name) = 'snacks'
WHERE LOWER(v.name) IN ('crimson snack stop', 'practice vendor')
  AND NOT EXISTS (
    SELECT 1 FROM foods f WHERE f.vendor_id = v.id AND LOWER(f.name) = LOWER('Cheese Sticks (5 pcs)')
  )
LIMIT 1;

INSERT INTO foods (vendor_id, category_id, name, description, price, image_path, thumb_path, stock_qty, is_available)
SELECT v.id, c.id, 'Calamares', 'Crispy squid rings with vinegar dip.', 50.00, NULL, NULL, NULL, 1
FROM vendors v
JOIN categories c ON (c.vendor_id = v.id OR c.vendor_id IS NULL) AND LOWER(c.name) = 'snacks'
WHERE LOWER(v.name) IN ('crimson snack stop', 'practice vendor')
  AND NOT EXISTS (
    SELECT 1 FROM foods f WHERE f.vendor_id = v.id AND LOWER(f.name) = LOWER('Calamares')
  )
LIMIT 1;

INSERT INTO foods (vendor_id, category_id, name, description, price, image_path, thumb_path, stock_qty, is_available)
SELECT v.id, c.id, 'Chicken Nuggets (6 pcs)', 'Crispy nuggets with dip.', 45.00, NULL, NULL, NULL, 1
FROM vendors v
JOIN categories c ON (c.vendor_id = v.id OR c.vendor_id IS NULL) AND LOWER(c.name) = 'snacks'
WHERE LOWER(v.name) IN ('crimson snack stop', 'practice vendor')
  AND NOT EXISTS (
    SELECT 1 FROM foods f WHERE f.vendor_id = v.id AND LOWER(f.name) = LOWER('Chicken Nuggets (6 pcs)')
  )
LIMIT 1;

INSERT INTO foods (vendor_id, category_id, name, description, price, image_path, thumb_path, stock_qty, is_available)
SELECT v.id, c.id, 'Empanada', 'Fried pastry with chicken and potato filling.', 25.00, NULL, NULL, NULL, 1
FROM vendors v
JOIN categories c ON (c.vendor_id = v.id OR c.vendor_id IS NULL) AND LOWER(c.name) = 'snacks'
WHERE LOWER(v.name) IN ('crimson snack stop', 'practice vendor')
  AND NOT EXISTS (
    SELECT 1 FROM foods f WHERE f.vendor_id = v.id AND LOWER(f.name) = LOWER('Empanada')
  )
LIMIT 1;

INSERT INTO foods (vendor_id, category_id, name, description, price, image_path, thumb_path, stock_qty, is_available)
SELECT v.id, c.id, 'Siopao', 'Steamed bun with asado filling.', 35.00, NULL, NULL, NULL, 1
FROM vendors v
JOIN categories c ON (c.vendor_id = v.id OR c.vendor_id IS NULL) AND LOWER(c.name) = 'snacks'
WHERE LOWER(v.name) IN ('crimson snack stop', 'practice vendor')
  AND NOT EXISTS (
    SELECT 1 FROM foods f WHERE f.vendor_id = v.id AND LOWER(f.name) = LOWER('Siopao')
  )
LIMIT 1;

-- 3. Noodles (2 items)
INSERT INTO foods (vendor_id, category_id, name, description, price, image_path, thumb_path, stock_qty, is_available)
SELECT v.id, c.id, 'Pancit Canton Cup', 'Stir-fried noodles with vegetables.', 40.00, NULL, NULL, NULL, 1
FROM vendors v
JOIN categories c ON (c.vendor_id = v.id OR c.vendor_id IS NULL) AND LOWER(c.name) = 'noodles'
WHERE LOWER(v.name) IN ('crimson snack stop', 'practice vendor')
  AND NOT EXISTS (
    SELECT 1 FROM foods f WHERE f.vendor_id = v.id AND LOWER(f.name) = LOWER('Pancit Canton Cup')
  )
LIMIT 1;

INSERT INTO foods (vendor_id, category_id, name, description, price, image_path, thumb_path, stock_qty, is_available)
SELECT v.id, c.id, 'Spicy Instant Noodles', 'Instant noodles with egg.', 35.00, NULL, NULL, NULL, 1
FROM vendors v
JOIN categories c ON (c.vendor_id = v.id OR c.vendor_id IS NULL) AND LOWER(c.name) = 'noodles'
WHERE LOWER(v.name) IN ('crimson snack stop', 'practice vendor')
  AND NOT EXISTS (
    SELECT 1 FROM foods f WHERE f.vendor_id = v.id AND LOWER(f.name) = LOWER('Spicy Instant Noodles')
  )
LIMIT 1;
