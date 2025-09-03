-- backend/db.sql
-- MySQL schema & seed data for Baweed Groceries LTD

DROP DATABASE IF EXISTS baweed_groceries;
CREATE DATABASE baweed_groceries CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE baweed_groceries;

-- Users (customers)
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Admins
CREATE TABLE admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(80) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Suppliers
CREATE TABLE suppliers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  contact_email VARCHAR(180),
  phone VARCHAR(60),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products (start with exactly 6 fruits per brief)
CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  image VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Inventory
CREATE TABLE inventory (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  quantity INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Orders
CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  full_name VARCHAR(160) NOT NULL,
  email VARCHAR(180) NOT NULL,
  address_line1 VARCHAR(200) NOT NULL,
  address_line2 VARCHAR(200),
  city VARCHAR(120) NOT NULL,
  postcode VARCHAR(40) NOT NULL,
  country VARCHAR(120) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Order Items
CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  price_each DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Support tickets (store alongside email attempt)
CREATE TABLE support_tickets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  email VARCHAR(180) NOT NULL,
  order_number VARCHAR(80),
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed admin
INSERT INTO admins (username, password_hash)
VALUES ('admin', SHA2('admin123', 256));

-- Seed 6 fruit products (no search needed as per brief)
INSERT INTO products (name, description, price, image) VALUES
('Apples', 'Crisp and sweet apples.', 3.99, 'https://d2t8nl1y0ie1km.cloudfront.net/images/thumbs/65fa9761d61902ef2307c76e_Appl-Fuji-P_1.webp'),
('Bananas', 'Fresh bananas, perfect for snacking.', 1.49, 'https://d2t8nl1y0ie1km.cloudfront.net/images/thumbs/65fa975ed61902ef2307c4e6_Banana-Meher-Shagor-Kola_1.webp'),
('Oranges', 'Juicy oranges packed with vitamin C.', 2.99, 'https://d2t8nl1y0ie1km.cloudfront.net/images/thumbs/677d5d5b69088fff0aef7363_Baby-Orange-China_1.webp'),
('Grape Juice', 'Seedless grapes, great for kids.', 4.49, 'https://d2t8nl1y0ie1km.cloudfront.net/images/thumbs/66826a33ed04c1252b7bea38_Jussvina-White-Grape-Juice-230ml-VN_1.webp'),
('Strawberries', 'Fresh strawberries, great for desserts.', 5.99, 'https://d2t8nl1y0ie1km.cloudfront.net/images/thumbs/668269ffed04c1252b7be6cf_American-Harvest-Basil-Seed-Strawberry-290ml_1.webp'),
('Blueberries', 'Sweet blueberries, antioxidant-rich.', 6.49, 'https://d2t8nl1y0ie1km.cloudfront.net/images/thumbs/66826a01ed04c1252b7be6e4_American-Harvest-Basil-Seed-Blueberry-290ml_1.webp');

-- Seed inventory (simple quantities)
INSERT INTO inventory (product_id, quantity) VALUES
(1, 150), (2, 180), (3, 120), (4, 90), (5, 60), (6, 70);

-- Seed a test supplier
INSERT INTO suppliers (name, contact_email, phone) VALUES
('Fresh Farms LTD', 'contact@freshfarms.example', '+44 20 7946 0000');