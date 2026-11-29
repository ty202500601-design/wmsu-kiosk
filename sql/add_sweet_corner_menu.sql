-- Idempotent migration: Add 9 new Snacks & Desserts to "Sweet Corner" (vendor_id looked up by name)
-- Existing items (Banana Cue, Halo-Halo, Leche Flan) are NOT modified.
-- Safe to run multiple times without creating duplicate rows.

START TRANSACTION;

SET @vendor_id := (
  SELECT id FROM vendors
  WHERE name = 'Sweet Corner'
  LIMIT 1
);

SET @cat_snacks := (
  SELECT id FROM categories
  WHERE vendor_id IS NULL AND name = 'Snacks'
  LIMIT 1
);

SET @cat_desserts := (
  SELECT id FROM categories
  WHERE vendor_id IS NULL AND name = 'Desserts'
  LIMIT 1
);

-- Snacks (3 new items)
INSERT INTO foods (vendor_id, category_id, name, description, price, image_path, thumb_path, stock_qty, is_available)
SELECT @vendor_id, @cat_snacks, 'Turon', 'Banana and langka spring roll with caramel.', 15.00, NULL, NULL, NULL, 1
FROM DUAL
WHERE @vendor_id IS NOT NULL AND @cat_snacks IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM foods WHERE vendor_id = @vendor_id AND LOWER(name) = LOWER('Turon'));

INSERT INTO foods (vendor_id, category_id, name, description, price, image_path, thumb_path, stock_qty, is_available)
SELECT @vendor_id, @cat_snacks, 'Camote Cue', 'Caramelized sweet potato on a stick.', 15.00, NULL, NULL, NULL, 1
FROM DUAL
WHERE @vendor_id IS NOT NULL AND @cat_snacks IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM foods WHERE vendor_id = @vendor_id AND LOWER(name) = LOWER('Camote Cue'));

INSERT INTO foods (vendor_id, category_id, name, description, price, image_path, thumb_path, stock_qty, is_available)
SELECT @vendor_id, @cat_snacks, 'Bibingka', 'Soft rice cake, served warm.', 35.00, NULL, NULL, NULL, 1
FROM DUAL
WHERE @vendor_id IS NOT NULL AND @cat_snacks IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM foods WHERE vendor_id = @vendor_id AND LOWER(name) = LOWER('Bibingka'));

-- Desserts (6 new items)
INSERT INTO foods (vendor_id, category_id, name, description, price, image_path, thumb_path, stock_qty, is_available)
SELECT @vendor_id, @cat_desserts, 'Halo-Halo Special', 'With leche flan, ube halaya and ice cream.', 70.00, NULL, NULL, NULL, 1
FROM DUAL
WHERE @vendor_id IS NOT NULL AND @cat_desserts IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM foods WHERE vendor_id = @vendor_id AND LOWER(name) = LOWER('Halo-Halo Special'));

INSERT INTO foods (vendor_id, category_id, name, description, price, image_path, thumb_path, stock_qty, is_available)
SELECT @vendor_id, @cat_desserts, 'Mais con Yelo', 'Sweet corn, milk and shaved ice.', 35.00, NULL, NULL, NULL, 1
FROM DUAL
WHERE @vendor_id IS NOT NULL AND @cat_desserts IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM foods WHERE vendor_id = @vendor_id AND LOWER(name) = LOWER('Mais con Yelo'));

INSERT INTO foods (vendor_id, category_id, name, description, price, image_path, thumb_path, stock_qty, is_available)
SELECT @vendor_id, @cat_desserts, 'Buko Pandan', 'Young coconut, pandan jelly and cream.', 35.00, NULL, NULL, NULL, 1
FROM DUAL
WHERE @vendor_id IS NOT NULL AND @cat_desserts IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM foods WHERE vendor_id = @vendor_id AND LOWER(name) = LOWER('Buko Pandan'));

INSERT INTO foods (vendor_id, category_id, name, description, price, image_path, thumb_path, stock_qty, is_available)
SELECT @vendor_id, @cat_desserts, 'Ube Halaya Cup', 'Creamy purple yam jam.', 30.00, NULL, NULL, NULL, 1
FROM DUAL
WHERE @vendor_id IS NOT NULL AND @cat_desserts IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM foods WHERE vendor_id = @vendor_id AND LOWER(name) = LOWER('Ube Halaya Cup'));

INSERT INTO foods (vendor_id, category_id, name, description, price, image_path, thumb_path, stock_qty, is_available)
SELECT @vendor_id, @cat_desserts, 'Maja Blanca', 'Coconut milk pudding with corn.', 25.00, NULL, NULL, NULL, 1
FROM DUAL
WHERE @vendor_id IS NOT NULL AND @cat_desserts IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM foods WHERE vendor_id = @vendor_id AND LOWER(name) = LOWER('Maja Blanca'));

INSERT INTO foods (vendor_id, category_id, name, description, price, image_path, thumb_path, stock_qty, is_available)
SELECT @vendor_id, @cat_desserts, 'Sago''t Gulaman', 'Sweet drink with sago pearls and gelatin.', 25.00, NULL, NULL, NULL, 1
FROM DUAL
WHERE @vendor_id IS NOT NULL AND @cat_desserts IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM foods WHERE vendor_id = @vendor_id AND LOWER(name) = LOWER('Sago''t Gulaman'));

COMMIT;
