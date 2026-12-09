-- Idempotent menu photo links + LQIP metadata for newly added food items
SET NAMES utf8mb4;

-- Cheesy Hotdog Sandwich (vendor 1)
UPDATE foods SET image_path='uploads/menu/1/16-cheesy-hotdog-sandwich.webp', thumb_path='uploads/menu/1/16-cheesy-hotdog-sandwich-thumb.webp', avg_color='#a16d2f', lqip='data:image/webp;base64,UklGRogAAABXRUJQVlA4IHwAAAAwAgCdASoQAAwAA8BgJbACdLoAEIoLTbpSoAD+7Q8EyosBM3Hpq7l+/q/nRhuBf/HC+OP12itlLw09Tim0wgxWQp/yUT2N6PIB2LdWDFM3LmsdPbPU0Hd8qZg/L1MYb5Yl/KHx4rkSbJAARdYmD68yYwyMuebDGaHmgAAA' WHERE vendor_id=1 AND LOWER(name)=LOWER('Cheesy Hotdog Sandwich');
-- Bottled Water (500ml) (vendor 1)
UPDATE foods SET image_path='uploads/menu/1/46-bottled-water-500ml.webp', thumb_path='uploads/menu/1/46-bottled-water-500ml-thumb.webp', avg_color='#dde7ee', lqip='data:image/webp;base64,UklGRkYAAABXRUJQVlA4IDoAAABQAgCdASoQAAwAA8BgJYwCdIE3J/gbt54RrOAA/vYTOaHrBt/93zUTEjxWL9N74eaVajzuxSw4YAAA' WHERE vendor_id=1 AND LOWER(name)=LOWER('Bottled Water (500ml)');
-- Extra Garlic Rice (vendor 2)
UPDATE foods SET image_path='uploads/menu/2/47-extra-garlic-rice.webp', thumb_path='uploads/menu/2/47-extra-garlic-rice-thumb.webp', avg_color='#ba9867', lqip='data:image/webp;base64,UklGRnIAAABXRUJQVlA4IGYAAABQAgCdASoQAAwAA8BgJbACdAYt9jaiBVRezwAA9r7LoYdnsbP23Guej8tkt/3kJQyAAAFiT4e2pBOor4R+JHasUJjCRl7Qnf2Szks91Drd5QoXubDaxDw9rTM/FK0UJpVLZdDQAAA=' WHERE vendor_id=2 AND LOWER(name)=LOWER('Extra Garlic Rice');
-- Extra Fried Egg (vendor 2)
UPDATE foods SET image_path='uploads/menu/2/48-extra-fried-egg.webp', thumb_path='uploads/menu/2/48-extra-fried-egg-thumb.webp', avg_color='#d3b991', lqip='data:image/webp;base64,UklGRnAAAABXRUJQVlA4IGQAAAAwAgCdASoQAAwAA8BgJbACdAEflZVCl4MvAAD+3xbjDPvSj6lr2Dc/AA0AD7rtlKpwwYW7FIJn9D8RTGJWfK5YxL5D4EEqMUXvrpuuUPo8hmDu3Gc+u8+MWsQDA+P3P/O6IAAA' WHERE vendor_id=2 AND LOWER(name)=LOWER('Extra Fried Egg');
-- Crispy Chicken Burger (vendor 3)
UPDATE foods SET image_path='uploads/menu/3/49-crispy-chicken-burger.webp', thumb_path='uploads/menu/3/49-crispy-chicken-burger-thumb.webp', avg_color='#c69965', lqip='data:image/webp;base64,UklGRoIAAABXRUJQVlA4IHYAAAAQAgCdASoQAAwAA8BgJbACdADHXao9J/jQAP7yb/x2dGhGTTCrNQsJntfmObtwv/xYRR79buE248XamQyGKGWCS7iWWazBok0n5OxBHiDZiW9ezTWTlDJtsR3LzvALloNW8pyrYdODmR81UAagf7IJnElCwAAA' WHERE vendor_id=3 AND LOWER(name)=LOWER('Crispy Chicken Burger');
-- Loaded Cheese Fries (Large) (vendor 3)
UPDATE foods SET image_path='uploads/menu/3/50-loaded-cheese-fries-large.webp', thumb_path='uploads/menu/3/50-loaded-cheese-fries-large-thumb.webp', avg_color='#7f6244', lqip='data:image/webp;base64,UklGRnIAAABXRUJQVlA4IGYAAAAQAgCdASoQAAwAA8BgJbACdAYstjrmcsJAAMs0oymWOt7sMiM2ZQuZysDk2vyxJybMBqxSnEfzuQdYFWP7NDGqWHOfWEQR+5r2lNi3/cDSJMDyrwOhSCfb7dCBMr0wpaBKqPwAAAA=' WHERE vendor_id=3 AND LOWER(name)=LOWER('Loaded Cheese Fries (Large)');
-- Spicy Fried Chicken with Rice (vendor 6)
UPDATE foods SET image_path='uploads/menu/6/51-spicy-fried-chicken-with-rice.webp', thumb_path='uploads/menu/6/51-spicy-fried-chicken-with-rice-thumb.webp', avg_color='#96592e', lqip='data:image/webp;base64,UklGRngAAABXRUJQVlA4IGwAAABQAgCdASoQAAwAA8BgJbACdLoAEJIZYFdm3qAA9myRVtsoBobdNNkR8ycxsDTTPvsoSzRXSsnNBl9locca7HeSAQDs5qrkWAwBcoHXgAAmEXzlsQDpmv9L0debe2pqczZxflvjGh85VvcAAAA=' WHERE vendor_id=6 AND LOWER(name)=LOWER('Spicy Fried Chicken with Rice');
-- Garlic Parmesan Chicken with Rice (vendor 6)
UPDATE foods SET image_path='uploads/menu/6/52-garlic-parmesan-chicken-with-rice.webp', thumb_path='uploads/menu/6/52-garlic-parmesan-chicken-with-rice-thumb.webp', avg_color='#c18f4c', lqip='data:image/webp;base64,UklGRnQAAABXRUJQVlA4IGgAAAAwAgCdASoQAAwAA8BgJbACdLoAEI8WMsLYAAD+X2OxfuvtfdNGIAoICpVyNfy7+lz1bZ8h4tcXV4q01RJ0yCZIZqaw7hr2h6jSl06vwIXWj2Yut6unoJL9CwSb6TRT/HjbropwD9lgAA==' WHERE vendor_id=6 AND LOWER(name)=LOWER('Garlic Parmesan Chicken with Rice');
-- Calamansi Juice (16oz) (vendor 7)
UPDATE foods SET image_path='uploads/menu/7/53-calamansi-juice-16oz.webp', thumb_path='uploads/menu/7/53-calamansi-juice-16oz-thumb.webp', avg_color='#e8d7b7', lqip='data:image/webp;base64,UklGRkYAAABXRUJQVlA4IDoAAAAQAgCdASoQAAwAA8BgJbACdAEPAK19La9gAP7x2BeF1KaE/26IrQ/BoyINjLuMeKcN/8esHEQXuGAA' WHERE vendor_id=7 AND LOWER(name)=LOWER('Calamansi Juice (16oz)');
UPDATE combos SET image_path='uploads/menu/7/28-fishball-10-pcs.webp', thumb_path='uploads/menu/7/28-fishball-10-pcs-thumb.webp' WHERE slug='crimson-street-mix';
UPDATE combos SET image_path='uploads/menu/7/30-siomai-4-pcs.webp', thumb_path='uploads/menu/7/30-siomai-4-pcs-thumb.webp' WHERE slug='crimson-merienda-set';
UPDATE combos SET image_path='uploads/menu/7/35-chicken-nuggets-6-pcs.webp', thumb_path='uploads/menu/7/35-chicken-nuggets-6-pcs-thumb.webp' WHERE slug='crimson-snack-box';
UPDATE combos SET image_path='uploads/menu/7/38-pancit-canton-cup.webp', thumb_path='uploads/menu/7/38-pancit-canton-cup-thumb.webp' WHERE slug='crimson-noodle-siomai';
