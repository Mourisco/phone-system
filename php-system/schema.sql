-- Meridian Mobile — Phone Sales System MySQL Schema
CREATE DATABASE IF NOT EXISTS meridian_mobile CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE meridian_mobile;

CREATE TABLE IF NOT EXISTS phones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sku VARCHAR(40) NOT NULL UNIQUE,
  brand VARCHAR(60) NOT NULL,
  name VARCHAR(120) NOT NULL,
  category ENUM('iPhone', 'Flagship', 'Foldable', 'Rugged', 'Gaming', 'Compact', 'Classic') NOT NULL,
  condition_type ENUM('New', 'Certified Refurbished') NOT NULL DEFAULT 'New',
  base_price DECIMAL(10, 2) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  display_spec VARCHAR(120) NOT NULL,
  processor_spec VARCHAR(120) NOT NULL,
  camera_spec VARCHAR(120) NOT NULL,
  battery_spec VARCHAR(80) NOT NULL,
  durability_spec VARCHAR(80) NOT NULL,
  summary TEXT NOT NULL,
  finishes_json JSON NOT NULL,
  storage_options_json JSON NOT NULL,
  image_url VARCHAR(255) DEFAULT '',
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_number VARCHAR(32) NOT NULL UNIQUE,
  customer_name VARCHAR(120) NOT NULL,
  customer_email VARCHAR(160) NOT NULL,
  customer_phone VARCHAR(40) NOT NULL,
  shipping_address VARCHAR(255) NOT NULL,
  postal_code VARCHAR(24) NOT NULL,
  payment_method ENUM('Apple Pay', 'Card', 'Cash on Delivery', 'Bank Transfer') NOT NULL DEFAULT 'Card',
  subtotal DECIMAL(10, 2) NOT NULL,
  shipping_fee DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  tax_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  total_amount DECIMAL(10, 2) NOT NULL,
  status ENUM('Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled') NOT NULL DEFAULT 'Confirmed',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  phone_id INT NOT NULL,
  phone_name VARCHAR(120) NOT NULL,
  selected_finish VARCHAR(60) NOT NULL,
  selected_storage VARCHAR(40) NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  quantity INT NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (phone_id) REFERENCES phones(id)
);

INSERT INTO phones
(sku, brand, name, category, condition_type, base_price, stock, display_spec, processor_spec, camera_spec, battery_spec, durability_spec, summary, finishes_json, storage_options_json, is_featured)
VALUES
('MRD-IPH-16PM', 'Apple', 'iPhone 16 Pro Max', 'iPhone', 'New', 1199.00, 21, '6.9" Super Retina XDR 120Hz', 'Apple A18 Pro 3nm', '48MP Fusion 5x Telephoto', '33h Video · 25W MagSafe', 'IP68 · Grade 5 Titanium', 'Titanium iPhone with Camera Control, 4K 120fps Dolby Vision, and Dual eSIM Quick Start.', '[{"name":"Desert Titanium","hex":"#C5A992"},{"name":"Natural Titanium","hex":"#9A968E"},{"name":"Black Titanium","hex":"#1F1F23"}]', '[{"label":"256 GB","delta":0},{"label":"512 GB","delta":200},{"label":"1 TB","delta":400}]', 1),
('MRD-IPH-16', 'Apple', 'iPhone 16', 'iPhone', 'New', 799.00, 28, '6.1" Super Retina XDR OLED', 'Apple A18 3nm', '48MP Fusion 2x Telephoto', '22h Video · MagSafe + USB-C', 'IP68 · Ceramic Shield', 'Color-infused glass back, Action button, Spatial Photos, and Apple Intelligence.', '[{"name":"Ultramarine","hex":"#3B5BDB"},{"name":"Teal","hex":"#2B8A88"},{"name":"Black","hex":"#1C1C1E"}]', '[{"label":"128 GB","delta":0},{"label":"256 GB","delta":100},{"label":"512 GB","delta":300}]', 1),
('MRD-IPH-16E', 'Apple', 'iPhone 16e', 'iPhone', 'New', 599.00, 25, '6.1" Super Retina XDR OLED', 'Apple A18 + C1 5G Modem', '48MP 2-in-1 Fusion', '26h Video · USB-C', 'IP68 · Aerospace Aluminum', 'Entry A18 iPhone with Face ID, Action button, and all-day battery life.', '[{"name":"Matte White","hex":"#F4F3EF"},{"name":"Matte Black","hex":"#1F1F21"}]', '[{"label":"128 GB","delta":0},{"label":"256 GB","delta":100}]', 0),
('MRD-FLG-16T', 'Apex', 'Apex 16 Titanium Pro', 'Flagship', 'New', 1199.00, 18, '6.7" LTPO OLED 120Hz', 'A18 Neural 3nm', '48MP Triple Periscope 5x', '4,685 mAh · 45W', 'IP68 · Grade 5 Titanium', 'Machined Grade 5 titanium chassis with tetraprism 5x optical zoom and ProRAW pipeline.', '[{"name":"Natural Titanium","hex":"#9A968E"},{"name":"Obsidian Black","hex":"#1C1C1E"},{"name":"Desert Stone","hex":"#C9B9A6"}]', '[{"label":"256 GB","delta":0},{"label":"512 GB","delta":200},{"label":"1 TB","delta":400}]', 1),
('MRD-FLD-7Z', 'Veloce', 'Veloce Fold Studio', 'Foldable', 'New', 1699.00, 9, '7.8" Dual LTPO AMOLED', 'Snapdragon 8 Elite', '50MP Hasselblad Triple', '5,000 mAh · 67W', 'IPX8 · Carbon Hinge', 'Ultra-thin 9.2mm book-style foldable built for split-screen spreadsheets, CAD, and media.', '[{"name":"Graphite Matte","hex":"#2F3136"},{"name":"Silver Alloy","hex":"#C7CCD1"}]', '[{"label":"512 GB","delta":0},{"label":"1 TB","delta":240}]', 1),
('MRD-RGD-X9', 'TerraCore', 'TerraCore Ridge X9', 'Rugged', 'New', 749.00, 24, '6.5" Gorilla Victus 2', 'Dimensity 8350 5G', '64MP Night Vision + Thermal', '10,800 mAh · 66W', 'IP69K · MIL-STD-810H', 'Submersible field phone with dual-frequency satellite SOS, FLIR thermal imaging, and 4-day battery.', '[{"name":"Slate Armor","hex":"#353B42"},{"name":"Expedition Olive","hex":"#4C5642"}]', '[{"label":"256 GB","delta":0},{"label":"512 GB","delta":120}]', 1),
('MRD-GAM-R8', 'Kuro', 'Kuro Blade 9 Pro', 'Gaming', 'New', 899.00, 14, '6.8" AMOLED 165Hz', 'Snapdragon 8 Elite OC', '50MP OIS Main + 16MP', '6,500 mAh · 120W', 'IP54 · Vapor Chamber', 'Active copper vapor cooling duct, ultrasonic shoulder triggers, and zero-notch 165Hz panel.', '[{"name":"Graphite Copper","hex":"#2A2A2D"},{"name":"Arctic Alloy","hex":"#D4D7DD"}]', '[{"label":"256 GB","delta":0},{"label":"512 GB","delta":150},{"label":"1 TB","delta":300}]', 1),
('MRD-CMP-S4', 'Nordic', 'Nordic Palm S4', 'Compact', 'New', 699.00, 22, '5.9" OLED 120Hz', 'Snapdragon 8 Gen 3', '50MP Gimbal OIS Dual', '4,300 mAh · 30W', 'IP68 · Ceramic Back', 'One-handed 146mm ceramic footprint without sacrificing flagship silicon or optical stabilization.', '[{"name":"Chalk Ceramic","hex":"#F2F0EB"},{"name":"Cobalt Ink","hex":"#1E3A8A"}]', '[{"label":"128 GB","delta":0},{"label":"256 GB","delta":80}]', 1),
('MRD-CLS-4G', 'Hearth', 'Hearth Signal 4G Classic', 'Classic', 'New', 149.00, 45, '2.8" IPS + Tactile Keys', 'Unisoc T117 4G LTE', '5MP Utility Lens', '2,200 mAh Removable', 'Polycarbonate · 2m Drop', 'Distraction-free tactile keypad phone with VoLTE crystal voice, dual-SIM, and 14-day standby.', '[{"name":"Matte Charcoal","hex":"#27272A"},{"name":"Warm Sand","hex":"#D6CFC2"}]', '[{"label":"32 GB","delta":0}]', 0);
