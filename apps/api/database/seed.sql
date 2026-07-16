-- Karvino seed data (optional alternative to Laravel seeders)
-- Prerequisites: run migrations first (php artisan migrate)
-- Usage: psql -U postgres -d karvino -f database/seed.sql

-- Demo user (password = "password" bcrypt)
INSERT INTO users (name, email, email_verified_at, password, created_at, updated_at)
VALUES (
  'Administrador Karvino',
  'admin@karvino.test',
  NOW(),
  '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
  NOW(),
  NOW()
)
ON CONFLICT (email) DO NOTHING;

-- Sample products
INSERT INTO products (name, brand, type, presentation, sale_price, stock, created_at, updated_at) VALUES
('Malbec Reserva', 'Catena Zapata', 'Tinto', '750ml', 89.90, 40, NOW(), NOW()),
('Chardonnay Estate', 'Concha y Toro', 'Blanco', '750ml', 54.50, 30, NOW(), NOW()),
('Cabernet Sauvignon', 'Santa Rita', 'Tinto', '750ml', 62.00, 25, NOW(), NOW()),
('Rosé Provence', 'Tabalí', 'Rosado', '750ml', 48.00, 20, NOW(), NOW()),
('Espumante Brut', 'Valdivieso', 'Espumante', '750ml', 71.00, 15, NOW(), NOW());

-- Initial kardex for each product
INSERT INTO kardex_movements (
  product_id, movement_type, quantity, stock_before, stock_after,
  reference_type, reference_id, reference_label, created_at, updated_at
)
SELECT
  id,
  'AJUSTE_INICIAL',
  stock,
  0,
  stock,
  'App\\Models\\Product',
  id,
  'STOCK_INICIAL',
  NOW(),
  NOW()
FROM products;
