USE mysql81;

-- 1) Remove duplicated rows, keep the latest id per logical key.
DELETE cp FROM couple_profiles cp
JOIN couple_profiles newer
  ON newer.wedding_id = cp.wedding_id
 AND newer.side = cp.side
 AND newer.id > cp.id;

DELETE fs FROM family_sections fs
JOIN family_sections newer
  ON newer.wedding_id = fs.wedding_id
 AND newer.side = fs.side
 AND newer.id > fs.id;

DELETE bq FROM bank_qr_sections bq
JOIN bank_qr_sections newer
  ON newer.wedding_id = bq.wedding_id
 AND newer.side = bq.side
 AND newer.id > bq.id;

DELETE we FROM wedding_events we
JOIN wedding_events newer
  ON newer.wedding_id = we.wedding_id
 AND newer.sort_order = we.sort_order
 AND newer.id > we.id;

DELETE gi FROM gallery_images gi
JOIN gallery_images newer
  ON newer.wedding_id = gi.wedding_id
 AND newer.sort_order = gi.sort_order
 AND newer.id > gi.id;

-- 2) Add unique constraints safely (skip if already exists).
SET @db_name = DATABASE();

SET @sql_stmt = IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS
   WHERE TABLE_SCHEMA = @db_name AND TABLE_NAME = 'couple_profiles' AND INDEX_NAME = 'uniq_couple_wedding_side') = 0,
  'ALTER TABLE couple_profiles ADD CONSTRAINT uniq_couple_wedding_side UNIQUE (wedding_id, side)',
  'SELECT "skip uniq_couple_wedding_side"'
);
PREPARE stmt FROM @sql_stmt; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql_stmt = IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS
   WHERE TABLE_SCHEMA = @db_name AND TABLE_NAME = 'family_sections' AND INDEX_NAME = 'uniq_family_sections_wedding_side') = 0,
  'ALTER TABLE family_sections ADD CONSTRAINT uniq_family_sections_wedding_side UNIQUE (wedding_id, side)',
  'SELECT "skip uniq_family_sections_wedding_side"'
);
PREPARE stmt FROM @sql_stmt; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql_stmt = IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS
   WHERE TABLE_SCHEMA = @db_name AND TABLE_NAME = 'bank_qr_sections' AND INDEX_NAME = 'uniq_bank_qr_wedding_side') = 0,
  'ALTER TABLE bank_qr_sections ADD CONSTRAINT uniq_bank_qr_wedding_side UNIQUE (wedding_id, side)',
  'SELECT "skip uniq_bank_qr_wedding_side"'
);
PREPARE stmt FROM @sql_stmt; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql_stmt = IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS
   WHERE TABLE_SCHEMA = @db_name AND TABLE_NAME = 'wedding_events' AND INDEX_NAME = 'uniq_wedding_events_wedding_sort') = 0,
  'ALTER TABLE wedding_events ADD CONSTRAINT uniq_wedding_events_wedding_sort UNIQUE (wedding_id, sort_order)',
  'SELECT "skip uniq_wedding_events_wedding_sort"'
);
PREPARE stmt FROM @sql_stmt; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql_stmt = IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS
   WHERE TABLE_SCHEMA = @db_name AND TABLE_NAME = 'gallery_images' AND INDEX_NAME = 'uniq_gallery_images_wedding_sort') = 0,
  'ALTER TABLE gallery_images ADD CONSTRAINT uniq_gallery_images_wedding_sort UNIQUE (wedding_id, sort_order)',
  'SELECT "skip uniq_gallery_images_wedding_sort"'
);
PREPARE stmt FROM @sql_stmt; EXECUTE stmt; DEALLOCATE PREPARE stmt;
