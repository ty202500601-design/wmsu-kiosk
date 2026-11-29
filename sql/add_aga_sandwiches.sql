-- Idempotent migration: Update existing "hatdog" -> "Grilled Hotdog" and add 4 sandwiches
-- for "Aga's Campus Bite" under the existing global "Burgers & Sandwiches" category.
-- Safe to run multiple times without creating duplicate rows.

START TRANSACTION;

SET @vendor_id := (
  SELECT id FROM vendors
  WHERE name = 'Aga''s Campus Bite'
  LIMIT 1
);

SET @category_id := (
  SELECT id FROM categories
  WHERE vendor_id IS NULL AND name = 'Burgers & Sandwiches'
  LIMIT 1
);

-- 1. Update existing "hatdog" (keeps same id & ₱20.00 price so carts/orders never break)
UPDATE foods
SET
  name = 'Grilled Hotdog',
  description = 'Juicy grilled hotdog on a stick.',
  category_id = COALESCE(@category_id, category_id)
WHERE vendor_id = @vendor_id
  AND LOWER(name) = 'hatdog';

-- 2. Insert the 4 new sandwiches only if (vendor_id, name) does not already exist
INSERT INTO foods (vendor_id, category_id, name, description, price, image_path, thumb_path, stock_qty, is_available)
SELECT @vendor_id, @category_id, 'Hotdog Sandwich', 'Hotdog in a bun with ketchup and mayo.', 35.00, NULL, NULL, NULL, 1
FROM DUAL
WHERE @vendor_id IS NOT NULL
  AND @category_id IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM foods WHERE vendor_id = @vendor_id AND LOWER(name) = LOWER('Hotdog Sandwich')
  );

INSERT INTO foods (vendor_id, category_id, name, description, price, image_path, thumb_path, stock_qty, is_available)
SELECT @vendor_id, @category_id, 'Cheesy Hotdog Sandwich', 'Hotdog with melted cheese.', 45.00, NULL, NULL, NULL, 1
FROM DUAL
WHERE @vendor_id IS NOT NULL
  AND @category_id IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM foods WHERE vendor_id = @vendor_id AND LOWER(name) = LOWER('Cheesy Hotdog Sandwich')
  );

INSERT INTO foods (vendor_id, category_id, name, description, price, image_path, thumb_path, stock_qty, is_available)
SELECT @vendor_id, @category_id, 'Egg Sandwich', 'Fried egg with mayo in a soft bun.', 30.00, NULL, NULL, NULL, 1
FROM DUAL
WHERE @vendor_id IS NOT NULL
  AND @category_id IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM foods WHERE vendor_id = @vendor_id AND LOWER(name) = LOWER('Egg Sandwich')
  );

INSERT INTO foods (vendor_id, category_id, name, description, price, image_path, thumb_path, stock_qty, is_available)
SELECT @vendor_id, @category_id, 'Ham & Cheese Sandwich', 'Toasted, with lettuce.', 45.00, NULL, NULL, NULL, 1
FROM DUAL
WHERE @vendor_id IS NOT NULL
  AND @category_id IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM foods WHERE vendor_id = @vendor_id AND LOWER(name) = LOWER('Ham & Cheese Sandwich')
  );

COMMIT;
