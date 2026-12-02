-- Runs once, the first time the MySQL volume is created.
-- Mirrors src/products/entities/product.entity.ts so the API works even with DB_SYNCHRONIZE=false.

CREATE TABLE IF NOT EXISTS `products` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `sku` varchar(64) NOT NULL,
  `name` varchar(150) NOT NULL,
  `description` text NULL,
  `price` decimal(10,2) NOT NULL,
  `stock` int unsigned NOT NULL DEFAULT 0,
  `isActive` tinyint NOT NULL DEFAULT 1,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_products_sku` (`sku`),
  KEY `IDX_products_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `products` (`sku`, `name`, `description`, `price`, `stock`, `isActive`) VALUES
  ('SKU-1001', 'Wireless Mouse', 'Ergonomic 2.4GHz wireless mouse', 499.00, 120, 1),
  ('SKU-1002', 'Mechanical Keyboard', 'RGB backlit, blue switches', 2899.00, 45, 1),
  ('SKU-1003', 'USB-C Hub', '7-in-1 hub with HDMI and PD', 1599.50, 60, 1),
  ('SKU-1004', '27" Monitor', 'QHD IPS 75Hz', 15999.00, 12, 1),
  ('SKU-1005', 'Laptop Stand', 'Aluminium, adjustable height', 1299.00, 0, 0);
