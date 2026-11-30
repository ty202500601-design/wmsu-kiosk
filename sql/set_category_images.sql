-- Add image_path column to categories and set transparent WebP icon paths
ALTER TABLE categories ADD COLUMN IF NOT EXISTS image_path VARCHAR(255) DEFAULT NULL AFTER icon;

UPDATE categories SET image_path='uploads/categories/rice-meals.webp' WHERE LOWER(name)='rice meals';
UPDATE categories SET image_path='uploads/categories/burgers-sandwiches.webp' WHERE LOWER(name)='burgers & sandwiches';
UPDATE categories SET image_path='uploads/categories/snacks.webp' WHERE LOWER(name)='snacks';
UPDATE categories SET image_path='uploads/categories/drinks.webp' WHERE LOWER(name)='drinks';
UPDATE categories SET image_path='uploads/categories/desserts.webp' WHERE LOWER(name)='desserts';
UPDATE categories SET image_path='uploads/categories/noodles.webp' WHERE LOWER(name)='noodles';
