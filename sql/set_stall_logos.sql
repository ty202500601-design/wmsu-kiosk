-- Add logo column to vendors (if missing) and assign SVG logos to all 6 active stalls
ALTER TABLE vendors ADD COLUMN IF NOT EXISTS logo VARCHAR(120) DEFAULT NULL AFTER banner;

UPDATE vendors SET logo='aga-campus-bite.svg' WHERE id=1;
UPDATE vendors SET logo='aling-nenas-kitchen.svg' WHERE id=2;
UPDATE vendors SET logo='burger-hub.svg' WHERE id=3;
UPDATE vendors SET logo='sweet-corner.svg' WHERE id=4;
UPDATE vendors SET logo='manok-corner.svg' WHERE id=6;
UPDATE vendors SET logo='crimson-snack-stop.svg' WHERE id=7;
