-- Idempotent menu variety & combo additions across stalls (zero UI changes)
-- Safe to run multiple times without creating duplicates.

SET NAMES utf8mb4;

-- 1. Aga's Campus Bite (vendor_id = 1)
INSERT INTO foods (vendor_id, category_id, name, description, price, stock_qty, is_available)
SELECT 1, c.id, 'Bottled Water (500ml)', 'Chilled purified drinking water.', 15.00, NULL, 1
FROM categories c WHERE c.vendor_id IS NULL AND LOWER(c.name) = 'drinks'
  AND NOT EXISTS (SELECT 1 FROM foods WHERE vendor_id = 1 AND LOWER(name) = LOWER('Bottled Water (500ml)'))
LIMIT 1;

-- 2. Aling Nena's Kitchen (vendor_id = 2)
INSERT INTO foods (vendor_id, category_id, name, description, price, stock_qty, is_available)
SELECT 2, c.id, 'Extra Garlic Rice', 'One cup of fragrant garlic fried rice.', 18.00, NULL, 1
FROM categories c WHERE c.vendor_id IS NULL AND LOWER(c.name) = 'rice meals'
  AND NOT EXISTS (SELECT 1 FROM foods WHERE vendor_id = 2 AND LOWER(name) = LOWER('Extra Garlic Rice'))
LIMIT 1;

INSERT INTO foods (vendor_id, category_id, name, description, price, stock_qty, is_available)
SELECT 2, c.id, 'Extra Fried Egg', 'Sunny-side up or over-easy fried egg add-on.', 15.00, NULL, 1
FROM categories c WHERE c.vendor_id IS NULL AND LOWER(c.name) = 'rice meals'
  AND NOT EXISTS (SELECT 1 FROM foods WHERE vendor_id = 2 AND LOWER(name) = LOWER('Extra Fried Egg'))
LIMIT 1;

-- 3. Burger Hub (vendor_id = 3)
INSERT INTO foods (vendor_id, category_id, name, description, price, stock_qty, is_available)
SELECT 3, c.id, 'Crispy Chicken Burger', 'Crispy seasoned chicken fillet with lettuce and mayo.', 65.00, NULL, 1
FROM categories c WHERE c.vendor_id IS NULL AND LOWER(c.name) = 'burgers & sandwiches'
  AND NOT EXISTS (SELECT 1 FROM foods WHERE vendor_id = 3 AND LOWER(name) = LOWER('Crispy Chicken Burger'))
LIMIT 1;

INSERT INTO foods (vendor_id, category_id, name, description, price, stock_qty, is_available)
SELECT 3, c.id, 'Loaded Cheese Fries (Large)', 'Crispy fries topped with warm cheddar cheese sauce.', 60.00, NULL, 1
FROM categories c WHERE c.vendor_id IS NULL AND LOWER(c.name) = 'snacks'
  AND NOT EXISTS (SELECT 1 FROM foods WHERE vendor_id = 3 AND LOWER(name) = LOWER('Loaded Cheese Fries (Large)'))
LIMIT 1;

-- 4. Manok Corner (vendor_id = 6)
INSERT INTO foods (vendor_id, category_id, name, description, price, stock_qty, is_available)
SELECT 6, c.id, 'Spicy Fried Chicken with Rice', 'Crispy spicy-glazed fried chicken served with steamed rice.', 75.00, NULL, 1
FROM categories c WHERE c.vendor_id IS NULL AND LOWER(c.name) = 'rice meals'
  AND NOT EXISTS (SELECT 1 FROM foods WHERE vendor_id = 6 AND LOWER(name) = LOWER('Spicy Fried Chicken with Rice'))
LIMIT 1;

INSERT INTO foods (vendor_id, category_id, name, description, price, stock_qty, is_available)
SELECT 6, c.id, 'Garlic Parmesan Chicken with Rice', 'Crispy chicken tossed in garlic parmesan glaze with rice.', 80.00, NULL, 1
FROM categories c WHERE c.vendor_id IS NULL AND LOWER(c.name) = 'rice meals'
  AND NOT EXISTS (SELECT 1 FROM foods WHERE vendor_id = 6 AND LOWER(name) = LOWER('Garlic Parmesan Chicken with Rice'))
LIMIT 1;

-- 5. Crimson Snack Stop (vendor_id = 7)
INSERT INTO foods (vendor_id, category_id, name, description, price, stock_qty, is_available)
SELECT 7, c.id, 'Calamansi Juice (16oz)', 'Refreshing chilled fresh calamansi drink.', 20.00, NULL, 1
FROM categories c WHERE c.vendor_id IS NULL AND LOWER(c.name) = 'drinks'
  AND NOT EXISTS (SELECT 1 FROM foods WHERE vendor_id = 7 AND LOWER(name) = LOWER('Calamansi Juice (16oz)'))
LIMIT 1;

INSERT INTO combos (vendor_id, slug, name, description, badge, price, regular_price, image_path, thumb_path, is_active)
SELECT 7, 'crimson-noodle-siomai', 'Noodles + Siomai Combo', 'Pancit Canton Cup paired with 4 pcs steamed pork siomai.', 'Student Saver', 60.00, 70.00, NULL, NULL, 1
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM combos WHERE slug = 'crimson-noodle-siomai');

INSERT INTO combo_items (combo_id, food_id, qty, sort_order)
SELECT c.id, f.id, 1, 1
FROM combos c JOIN foods f ON f.vendor_id = 7 AND LOWER(f.name) = LOWER('Pancit Canton Cup')
WHERE c.slug = 'crimson-noodle-siomai'
  AND NOT EXISTS (SELECT 1 FROM combo_items ci WHERE ci.combo_id = c.id AND ci.food_id = f.id);

INSERT INTO combo_items (combo_id, food_id, qty, sort_order)
SELECT c.id, f.id, 1, 2
FROM combos c JOIN foods f ON f.vendor_id = 7 AND LOWER(f.name) = LOWER('Siomai (4 pcs)')
WHERE c.slug = 'crimson-noodle-siomai'
  AND NOT EXISTS (SELECT 1 FROM combo_items ci WHERE ci.combo_id = c.id AND ci.food_id = f.id);
