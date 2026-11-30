-- Remove the kangkong chips test item from Crimson Snack Stop (vendor 7) and set WebP paths for all 12 items
DELETE FROM foods WHERE vendor_id=7 AND LOWER(name)='kangkong chips';

UPDATE foods SET image_path='uploads/menu/7/28-fishball-10-pcs.webp', thumb_path='uploads/menu/7/28-fishball-10-pcs-thumb.webp' WHERE id=28 AND vendor_id=7;
UPDATE foods SET image_path='uploads/menu/7/29-kwek-kwek-5-pcs.webp', thumb_path='uploads/menu/7/29-kwek-kwek-5-pcs-thumb.webp' WHERE id=29 AND vendor_id=7;
UPDATE foods SET image_path='uploads/menu/7/30-siomai-4-pcs.webp', thumb_path='uploads/menu/7/30-siomai-4-pcs-thumb.webp' WHERE id=30 AND vendor_id=7;
UPDATE foods SET image_path='uploads/menu/7/31-lumpiang-shanghai-6-pcs.webp', thumb_path='uploads/menu/7/31-lumpiang-shanghai-6-pcs-thumb.webp' WHERE id=31 AND vendor_id=7;
UPDATE foods SET image_path='uploads/menu/7/32-chicken-skewers-2-sticks.webp', thumb_path='uploads/menu/7/32-chicken-skewers-2-sticks-thumb.webp' WHERE id=32 AND vendor_id=7;
UPDATE foods SET image_path='uploads/menu/7/33-cheese-sticks-5-pcs.webp', thumb_path='uploads/menu/7/33-cheese-sticks-5-pcs-thumb.webp' WHERE id=33 AND vendor_id=7;
UPDATE foods SET image_path='uploads/menu/7/34-calamares.webp', thumb_path='uploads/menu/7/34-calamares-thumb.webp' WHERE id=34 AND vendor_id=7;
UPDATE foods SET image_path='uploads/menu/7/35-chicken-nuggets-6-pcs.webp', thumb_path='uploads/menu/7/35-chicken-nuggets-6-pcs-thumb.webp' WHERE id=35 AND vendor_id=7;
UPDATE foods SET image_path='uploads/menu/7/36-empanada.webp', thumb_path='uploads/menu/7/36-empanada-thumb.webp' WHERE id=36 AND vendor_id=7;
UPDATE foods SET image_path='uploads/menu/7/37-siopao.webp', thumb_path='uploads/menu/7/37-siopao-thumb.webp' WHERE id=37 AND vendor_id=7;
UPDATE foods SET image_path='uploads/menu/7/38-pancit-canton-cup.webp', thumb_path='uploads/menu/7/38-pancit-canton-cup-thumb.webp' WHERE id=38 AND vendor_id=7;
UPDATE foods SET image_path='uploads/menu/7/39-spicy-instant-noodles.webp', thumb_path='uploads/menu/7/39-spicy-instant-noodles-thumb.webp' WHERE id=39 AND vendor_id=7;
