-- Idempotent menu migration for "Ambilat Canteen" (vendors.id = 6)
-- 1. Ensures "Rice Meals" category exists with '🍚' emoji icon.
-- 2. Removes the "kangkong chips" ("chips ni josh") test item from vendor 6 only.
-- 3. Adds 6 Rice Meals items (in stock & available, image fields NULL for "NO PHOTO" placeholder).
-- Safe to run multiple times without creating duplicate categories or items.

SET NAMES utf8mb4;

-- 0. Rename stall 6 ("Ambilat Canteen") to "Manok Corner"
UPDATE vendors
SET name = 'Manok Corner',
    gcash_name = IF(gcash_name = 'Ambilat Canteen', 'Manok Corner', gcash_name),
    maya_name = IF(maya_name = 'Ambilat Canteen', 'Manok Corner', maya_name)
WHERE id = 6;

-- 1. Ensure "Rice Meals" category exists (and restore '🍚' icon if placeholder '?')
INSERT INTO categories (vendor_id, name, icon)
SELECT NULL, 'Rice Meals', _utf8mb4 0xF09F8D9A
FROM DUAL
WHERE NOT EXISTS (
  SELECT 1 FROM categories c
  WHERE (c.vendor_id IS NULL OR c.vendor_id = 6)
    AND LOWER(c.name) = 'rice meals'
);

UPDATE categories
SET icon = _utf8mb4 0xF09F8D9A
WHERE vendor_id IS NULL
  AND LOWER(name) = 'rice meals'
  AND (icon = '' OR icon = '?');

-- 2. Remove the "kangkong chips" ("chips ni josh") test item from Ambilat Canteen (vendor 6)
DELETE f
FROM foods f
JOIN vendors v ON v.id = f.vendor_id
WHERE (v.id = 6 OR LOWER(v.name) = 'ambilat canteen')
  AND LOWER(f.name) = 'kangkong chips'
  AND LOWER(f.description) = 'chips ni josh';

-- 3. Add the 6 Rice Meals items (skipping any that already exist for vendor 6)
INSERT INTO foods (vendor_id, category_id, name, description, price, image, image_path, thumb_path, stock_qty, is_available)
SELECT v.id, c.id, 'Fried Chicken with Rice', 'Crispy golden fried chicken served with steamed rice and gravy.', 70.00, NULL, NULL, NULL, NULL, 1
FROM vendors v
JOIN categories c ON (c.vendor_id = v.id OR c.vendor_id IS NULL) AND LOWER(c.name) = 'rice meals'
WHERE v.id = 6
  AND NOT EXISTS (
    SELECT 1 FROM foods f WHERE f.vendor_id = v.id AND LOWER(f.name) = LOWER('Fried Chicken with Rice')
  )
LIMIT 1;

INSERT INTO foods (vendor_id, category_id, name, description, price, image, image_path, thumb_path, stock_qty, is_available)
SELECT v.id, c.id, 'Chicken Adobo Rice Meal', 'Tender chicken simmered in soy sauce, vinegar and garlic, served with rice.', 65.00, NULL, NULL, NULL, NULL, 1
FROM vendors v
JOIN categories c ON (c.vendor_id = v.id OR c.vendor_id IS NULL) AND LOWER(c.name) = 'rice meals'
WHERE v.id = 6
  AND NOT EXISTS (
    SELECT 1 FROM foods f WHERE f.vendor_id = v.id AND LOWER(f.name) = LOWER('Chicken Adobo Rice Meal')
  )
LIMIT 1;

INSERT INTO foods (vendor_id, category_id, name, description, price, image, image_path, thumb_path, stock_qty, is_available)
SELECT v.id, c.id, 'Chicken Teriyaki Bowl', 'Glazed sweet-savory chicken over rice with sesame seeds.', 75.00, NULL, NULL, NULL, NULL, 1
FROM vendors v
JOIN categories c ON (c.vendor_id = v.id OR c.vendor_id IS NULL) AND LOWER(c.name) = 'rice meals'
WHERE v.id = 6
  AND NOT EXISTS (
    SELECT 1 FROM foods f WHERE f.vendor_id = v.id AND LOWER(f.name) = LOWER('Chicken Teriyaki Bowl')
  )
LIMIT 1;

INSERT INTO foods (vendor_id, category_id, name, description, price, image, image_path, thumb_path, stock_qty, is_available)
SELECT v.id, c.id, 'Chicken Tocino Rice Meal', 'Sweet cured chicken served with garlic rice and a fried egg.', 70.00, NULL, NULL, NULL, NULL, 1
FROM vendors v
JOIN categories c ON (c.vendor_id = v.id OR c.vendor_id IS NULL) AND LOWER(c.name) = 'rice meals'
WHERE v.id = 6
  AND NOT EXISTS (
    SELECT 1 FROM foods f WHERE f.vendor_id = v.id AND LOWER(f.name) = LOWER('Chicken Tocino Rice Meal')
  )
LIMIT 1;

INSERT INTO foods (vendor_id, category_id, name, description, price, image, image_path, thumb_path, stock_qty, is_available)
SELECT v.id, c.id, 'Chicken Sisig Rice Bowl', 'Sizzling chopped chicken with onions and a little chili, served over rice.', 70.00, NULL, NULL, NULL, NULL, 1
FROM vendors v
JOIN categories c ON (c.vendor_id = v.id OR c.vendor_id IS NULL) AND LOWER(c.name) = 'rice meals'
WHERE v.id = 6
  AND NOT EXISTS (
    SELECT 1 FROM foods f WHERE f.vendor_id = v.id AND LOWER(f.name) = LOWER('Chicken Sisig Rice Bowl')
  )
LIMIT 1;

INSERT INTO foods (vendor_id, category_id, name, description, price, image, image_path, thumb_path, stock_qty, is_available)
SELECT v.id, c.id, 'Chicken Curry with Rice', 'Chicken and potatoes in a mild, creamy curry sauce with rice.', 75.00, NULL, NULL, NULL, NULL, 1
FROM vendors v
JOIN categories c ON (c.vendor_id = v.id OR c.vendor_id IS NULL) AND LOWER(c.name) = 'rice meals'
WHERE v.id = 6
  AND NOT EXISTS (
    SELECT 1 FROM foods f WHERE f.vendor_id = v.id AND LOWER(f.name) = LOWER('Chicken Curry with Rice')
  )
LIMIT 1;
