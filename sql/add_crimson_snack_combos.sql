-- Idempotent combo tables & 3 Crimson Snack Stop combos (autocommit, one small statement at a time)
-- Linked to Stall 7 (vendors.id = 7, 'Practice Vendor' / 'Crimson Snack Stop') and foods IDs:
--   28 = Fishball (10 pcs)          [20.00]
--   29 = Kwek-Kwek (5 pcs)          [25.00]
--   30 = Siomai (4 pcs)             [30.00]
--   31 = Lumpiang Shanghai (6 pcs)  [35.00]
--   33 = Cheese Sticks (5 pcs)      [25.00]
--   35 = Chicken Nuggets (6 pcs)    [45.00]

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS combos (
  id INT(11) NOT NULL AUTO_INCREMENT,
  vendor_id INT(11) NOT NULL,
  slug VARCHAR(64) NOT NULL,
  name VARCHAR(100) NOT NULL,
  description VARCHAR(255) NOT NULL DEFAULT '',
  badge VARCHAR(40) NOT NULL DEFAULT 'Best Value',
  price DECIMAL(10,2) NOT NULL,
  regular_price DECIMAL(10,2) NOT NULL,
  image_path VARCHAR(255) DEFAULT NULL,
  thumb_path VARCHAR(255) DEFAULT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_combos_slug (slug),
  KEY idx_combos_vendor_active (vendor_id, is_active),
  CONSTRAINT fk_combos_vendor FOREIGN KEY (vendor_id) REFERENCES vendors (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS combo_items (
  id INT(11) NOT NULL AUTO_INCREMENT,
  combo_id INT(11) NOT NULL,
  food_id INT(11) NOT NULL,
  qty INT(11) NOT NULL DEFAULT 1,
  sort_order INT(11) NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  UNIQUE KEY uq_combo_food (combo_id, food_id),
  KEY idx_ci_food (food_id),
  CONSTRAINT fk_ci_combo FOREIGN KEY (combo_id) REFERENCES combos (id) ON DELETE CASCADE,
  CONSTRAINT fk_ci_food FOREIGN KEY (food_id) REFERENCES foods (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Combo 1: Street Mix — Fishball (10 pcs) [#28] + Kwek-Kwek (5 pcs) [#29] -> 40.00 (separate 45.00)
INSERT INTO combos (vendor_id, slug, name, description, badge, price, regular_price, image_path, thumb_path, is_active)
SELECT v.id, 'crimson-street-mix', 'Street Mix', 'Fried fishballs and kwek-kwek with sweet, spicy & vinegar dips.', 'Student Favorite', 40.00, 45.00, NULL, NULL, 1
FROM vendors v
WHERE v.id = 7
  AND NOT EXISTS (SELECT 1 FROM combos c WHERE c.slug = 'crimson-street-mix')
LIMIT 1;

INSERT INTO combo_items (combo_id, food_id, qty, sort_order)
SELECT c.id, f.id, 1, 1
FROM combos c
JOIN foods f ON f.id = 28 AND f.vendor_id = c.vendor_id
WHERE c.slug = 'crimson-street-mix'
  AND NOT EXISTS (SELECT 1 FROM combo_items ci WHERE ci.combo_id = c.id AND ci.food_id = f.id);

INSERT INTO combo_items (combo_id, food_id, qty, sort_order)
SELECT c.id, f.id, 1, 2
FROM combos c
JOIN foods f ON f.id = 29 AND f.vendor_id = c.vendor_id
WHERE c.slug = 'crimson-street-mix'
  AND NOT EXISTS (SELECT 1 FROM combo_items ci WHERE ci.combo_id = c.id AND ci.food_id = f.id);

-- Combo 2: Merienda Set — Siomai (4 pcs) [#30] + Cheese Sticks (5 pcs) [#33] -> 50.00 (separate 55.00)
INSERT INTO combos (vendor_id, slug, name, description, badge, price, regular_price, image_path, thumb_path, is_active)
SELECT v.id, 'crimson-merienda-set', 'Merienda Set', 'Steamed pork siomai paired with crispy fried cheese sticks.', 'Merienda Saver', 50.00, 55.00, NULL, NULL, 1
FROM vendors v
WHERE v.id = 7
  AND NOT EXISTS (SELECT 1 FROM combos c WHERE c.slug = 'crimson-merienda-set')
LIMIT 1;

INSERT INTO combo_items (combo_id, food_id, qty, sort_order)
SELECT c.id, f.id, 1, 1
FROM combos c
JOIN foods f ON f.id = 30 AND f.vendor_id = c.vendor_id
WHERE c.slug = 'crimson-merienda-set'
  AND NOT EXISTS (SELECT 1 FROM combo_items ci WHERE ci.combo_id = c.id AND ci.food_id = f.id);

INSERT INTO combo_items (combo_id, food_id, qty, sort_order)
SELECT c.id, f.id, 1, 2
FROM combos c
JOIN foods f ON f.id = 33 AND f.vendor_id = c.vendor_id
WHERE c.slug = 'crimson-merienda-set'
  AND NOT EXISTS (SELECT 1 FROM combo_items ci WHERE ci.combo_id = c.id AND ci.food_id = f.id);

-- Combo 3: Snack Box — Chicken Nuggets (6 pcs) [#35] + Lumpiang Shanghai (6 pcs) [#31] -> 70.00 (separate 80.00)
INSERT INTO combos (vendor_id, slug, name, description, badge, price, regular_price, image_path, thumb_path, is_active)
SELECT v.id, 'crimson-snack-box', 'Snack Box', 'Crispy chicken nuggets and golden pork lumpiang shanghai with dips.', 'Best Value', 70.00, 80.00, NULL, NULL, 1
FROM vendors v
WHERE v.id = 7
  AND NOT EXISTS (SELECT 1 FROM combos c WHERE c.slug = 'crimson-snack-box')
LIMIT 1;

INSERT INTO combo_items (combo_id, food_id, qty, sort_order)
SELECT c.id, f.id, 1, 1
FROM combos c
JOIN foods f ON f.id = 35 AND f.vendor_id = c.vendor_id
WHERE c.slug = 'crimson-snack-box'
  AND NOT EXISTS (SELECT 1 FROM combo_items ci WHERE ci.combo_id = c.id AND ci.food_id = f.id);

INSERT INTO combo_items (combo_id, food_id, qty, sort_order)
SELECT c.id, f.id, 1, 2
FROM combos c
JOIN foods f ON f.id = 31 AND f.vendor_id = c.vendor_id
WHERE c.slug = 'crimson-snack-box'
  AND NOT EXISTS (SELECT 1 FROM combo_items ci WHERE ci.combo_id = c.id AND ci.food_id = f.id);
