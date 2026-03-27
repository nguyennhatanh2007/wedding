CREATE DATABASE IF NOT EXISTS mysql81 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE mysql81;

CREATE TABLE IF NOT EXISTS weddings (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  wedding_date DATETIME NOT NULL,
  hero_title VARCHAR(255) NOT NULL,
  hero_subtitle VARCHAR(255) NOT NULL,
  quote_text TEXT NOT NULL,
  quote_label VARCHAR(255) DEFAULT NULL,
  countdown_label VARCHAR(120) NOT NULL DEFAULT 'Countdown',
  welcome_text TEXT DEFAULT NULL,
  music_url TEXT DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS couple_profiles (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  wedding_id INT UNSIGNED NOT NULL,
  side ENUM('groom', 'bride') NOT NULL,
  display_name VARCHAR(255) NOT NULL,
  role_label VARCHAR(120) NOT NULL,
  avatar_url TEXT NOT NULL,
  description TEXT DEFAULT NULL,
  couple_prelude TEXT DEFAULT NULL,
  ornament_note VARCHAR(255) DEFAULT NULL,
  PRIMARY KEY (id),
  KEY idx_couple_profiles_wedding_id (wedding_id),
  UNIQUE KEY uniq_couple_wedding_side (wedding_id, side),
  CONSTRAINT fk_couple_profiles_wedding FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS wedding_events (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  wedding_id INT UNSIGNED NOT NULL,
  title VARCHAR(255) NOT NULL,
  event_date VARCHAR(120) NOT NULL,
  event_time VARCHAR(120) NOT NULL,
  location_name VARCHAR(255) NOT NULL,
  map_url TEXT NOT NULL,
  icon_key VARCHAR(60) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_wedding_events_wedding_id (wedding_id),
  UNIQUE KEY uniq_wedding_events_wedding_sort (wedding_id, sort_order),
  CONSTRAINT fk_wedding_events_wedding FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS family_sections (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  wedding_id INT UNSIGNED NOT NULL,
  side ENUM('groom_family', 'bride_family') NOT NULL,
  title VARCHAR(255) NOT NULL,
  subtitle VARCHAR(255) DEFAULT NULL,
  notes TEXT DEFAULT NULL,
  PRIMARY KEY (id),
  KEY idx_family_sections_wedding_id (wedding_id),
  UNIQUE KEY uniq_family_sections_wedding_side (wedding_id, side),
  CONSTRAINT fk_family_sections_wedding FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS gallery_images (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  wedding_id INT UNSIGNED NOT NULL,
  image_url TEXT NOT NULL,
  title VARCHAR(255) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_gallery_images_wedding_id (wedding_id),
  UNIQUE KEY uniq_gallery_images_wedding_sort (wedding_id, sort_order),
  CONSTRAINT fk_gallery_images_wedding FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS bank_qr_sections (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  wedding_id INT UNSIGNED NOT NULL,
  side ENUM('groom', 'bride') NOT NULL,
  beneficiary_name VARCHAR(255) NOT NULL,
  bank_name VARCHAR(255) NOT NULL,
  account_number VARCHAR(120) NOT NULL,
  qr_image_url TEXT NOT NULL,
  PRIMARY KEY (id),
  KEY idx_bank_qr_sections_wedding_id (wedding_id),
  UNIQUE KEY uniq_bank_qr_wedding_side (wedding_id, side),
  CONSTRAINT fk_bank_qr_sections_wedding FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE
);

INSERT INTO weddings (id, wedding_date, hero_title, hero_subtitle, quote_text, quote_label, countdown_label, welcome_text, music_url)
VALUES (
  1,
  '2026-03-28 18:00:00',
  'MẠNH HƯNG & HUYỀN TRANG',
  'We get marrieD',
  'Hôn nhân là chuyện cả đời. Yêu người vừa ý, cưới người mình thương.',
  'Hôn nhân là chuyện cả đời',
  'Countdown',
  'Chúng mình trân trọng kính mời gia đình và bạn bè đến chung vui trong ngày trọng đại.',
  'https://cdn.pixabay.com/download/audio/2022/03/10/audio_2d71b0c2c5.mp3?filename=romantic-piano-ambient-113842.mp3'
)
ON DUPLICATE KEY UPDATE
  wedding_date = VALUES(wedding_date),
  hero_title = VALUES(hero_title),
  hero_subtitle = VALUES(hero_subtitle),
  quote_text = VALUES(quote_text),
  quote_label = VALUES(quote_label),
  countdown_label = VALUES(countdown_label),
  welcome_text = VALUES(welcome_text),
  music_url = VALUES(music_url);

INSERT INTO couple_profiles (wedding_id, side, display_name, role_label, avatar_url, description, couple_prelude, ornament_note)
VALUES
  (1, 'groom', 'Mạnh Hưng', 'Chú rể', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=80', 'Người mang đến sự ấm áp, điềm tĩnh và chân thành trong từng hành trình.', 'Phần tựa cho section couple', 'Decorative lines'),
  (1, 'bride', 'Huyền Trang', 'Cô dâu', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=900&q=80', 'Người giữ cho những điều nhỏ bé trở nên mềm mại, tinh tế và đầy yêu thương.', 'Phần tựa cho section couple', 'Decorative lines')
ON DUPLICATE KEY UPDATE
  display_name = VALUES(display_name),
  role_label = VALUES(role_label),
  avatar_url = VALUES(avatar_url),
  description = VALUES(description),
  couple_prelude = VALUES(couple_prelude),
  ornament_note = VALUES(ornament_note);

INSERT INTO wedding_events (wedding_id, title, event_date, event_time, location_name, map_url, icon_key, sort_order)
VALUES
  (1, 'Lễ Vu Quy', 'Thứ Bảy, 28/03/2026', '08:00 - 10:00', 'Tư gia nhà gái, Q. Gò Vấp, TP.HCM', 'https://www.google.com/maps/search/?api=1&query=Tu+gia+nha+gai+Go+Vap+TPHCM', 'flower', 1),
  (1, 'Lễ Thành Hôn', 'Thứ Bảy, 28/03/2026', '11:00 - 12:30', 'Trung tâm tiệc cưới Emerald, TP.HCM', 'https://www.google.com/maps/search/?api=1&query=Trung+tam+tiec+cuoi+Emerald+TPHCM', 'clock', 2),
  (1, 'Tiệc Cưới', 'Thứ Bảy, 28/03/2026', '18:00 - 21:30', 'Sảnh Jasmine, Riverside Palace', 'https://www.google.com/maps/search/?api=1&query=Riverside+Palace+TPHCM', 'venue', 3),
  (1, 'Tiệc Nhà Trai', 'Chủ Nhật, 29/03/2026', '10:30 - 13:00', 'Tư gia nhà trai, Q. 12, TP.HCM', 'https://www.google.com/maps/search/?api=1&query=Tu+gia+nha+trai+Quan+12+TPHCM', 'music', 4)
ON DUPLICATE KEY UPDATE
  event_date = VALUES(event_date),
  event_time = VALUES(event_time),
  location_name = VALUES(location_name),
  map_url = VALUES(map_url),
  icon_key = VALUES(icon_key),
  sort_order = VALUES(sort_order);

INSERT INTO family_sections (wedding_id, side, title, subtitle, notes)
VALUES
  (1, 'bride_family', 'Nhà Gái', 'Gia đình cô dâu', 'Ông: Nguyễn Văn An - Chủ tịch HĐQT\nBà: Trần Thị Nhã - Nội trợ'),
  (1, 'groom_family', 'Nhà Trai', 'Gia đình chú rể', 'Ông: Lê Minh Quân - Doanh nhân\nBà: Phạm Thu Hằng - Giáo viên')
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  subtitle = VALUES(subtitle),
  notes = VALUES(notes);

INSERT INTO gallery_images (wedding_id, image_url, title, sort_order)
VALUES
  (1, 'https://images.unsplash.com/photo-1523438097201-512ae7d59f1b?auto=format&fit=crop&w=900&q=80', 'Khoảnh khắc đầu tiên', 1),
  (1, 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80', 'Ánh nhìn dịu dàng', 2),
  (1, 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=80', 'Nụ cười bên nhau', 3),
  (1, 'https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=900&q=80', 'Bình yên', 4),
  (1, 'https://images.unsplash.com/photo-1529634806980-85c3dd6d34ac?auto=format&fit=crop&w=900&q=80', 'Nhẹ nhàng', 5),
  (1, 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=900&q=80', 'Thề ước', 6),
  (1, 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80', 'Khởi đầu', 7),
  (1, 'https://images.unsplash.com/photo-1523438097201-512ae7d59f1b?auto=format&fit=crop&w=900&q=80', 'Bên nhau', 8),
  (1, 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=80', 'Dịu dàng', 9)
ON DUPLICATE KEY UPDATE
  image_url = VALUES(image_url),
  title = VALUES(title),
  sort_order = VALUES(sort_order);

INSERT INTO bank_qr_sections (wedding_id, side, beneficiary_name, bank_name, account_number, qr_image_url)
VALUES
  (1, 'groom', 'Nguyễn Văn Hưng', 'MB Bank', '012345678901', 'https://placehold.co/320x320?text=QR+Groom'),
  (1, 'bride', 'Trần Thị Huyền Trang', 'Vietcombank', '098765432109', 'https://placehold.co/320x320?text=QR+Bride')
ON DUPLICATE KEY UPDATE
  beneficiary_name = VALUES(beneficiary_name),
  bank_name = VALUES(bank_name),
  account_number = VALUES(account_number),
  qr_image_url = VALUES(qr_image_url);

-- RSVPs table for storing guest responses/messages
CREATE TABLE IF NOT EXISTS rsvps (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  wedding_id INT UNSIGNED NOT NULL,
  guest_name VARCHAR(255) NOT NULL,
  `option` VARCHAR(120) NOT NULL,
  message TEXT DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_rsvps_wedding_id (wedding_id),
  CONSTRAINT fk_rsvps_wedding FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE
);

INSERT INTO rsvps (wedding_id, guest_name, `option`, message)
VALUES
  (1, 'Lan', 'Sẽ tham dự', 'Chúc hai bạn trăm năm hạnh phúc!'),
  (1, 'Minh', 'Sẽ tham dự', 'Chúc mừng nhé! Mong hai bạn hạnh phúc.'),
  (1, 'Hằng', 'Chưa chắc', 'Có thể đến muộn.'),
  (1, 'Trang', 'Không thể tham dự', 'Xin lỗi mình bận công việc.'),
  (1, 'An', 'Sẽ tham dự', 'Chúc hai bạn mãi yêu thương!')
ON DUPLICATE KEY UPDATE
  guest_name = VALUES(guest_name),
  `option` = VALUES(`option`),
  message = VALUES(message);