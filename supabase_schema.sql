-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Storage Bucket Configuration
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

create policy "Public Access to Product Images"
  on storage.objects for select
  using ( bucket_id = 'product-images' );

-- Create products table
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on products (publicly readable, only admin writable)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public profiles are viewable by everyone."
  ON products FOR SELECT
  USING ( true );

-- Prevent manual updates and deletes on products from the public API
CREATE POLICY "Block manual updates to products"
  ON products FOR UPDATE
  WITH CHECK ( false );

CREATE POLICY "Block manual deletes from products"
  ON products FOR DELETE
  USING ( false );

-- Create orders table linked to auth.users
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  total_amount NUMERIC(10, 2) NOT NULL CHECK (total_amount >= 0),
  status TEXT NOT NULL DEFAULT 'COMPLETED',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on orders (users can only see their own orders)
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own orders."
  ON orders FOR SELECT
  USING ( auth.uid() = user_id );

-- Prevent manual inserts into orders from the public API
CREATE POLICY "Block manual inserts to orders"
  ON orders FOR INSERT
  WITH CHECK ( false );

-- Prevent manual updates and deletes on orders from the public API
CREATE POLICY "Block manual updates to orders"
  ON orders FOR UPDATE
  WITH CHECK ( false );

CREATE POLICY "Block manual deletes from orders"
  ON orders FOR DELETE
  USING ( false );

-- Create order items table
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0)
);

-- Enable RLS on order items
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own order items."
  ON order_items FOR SELECT
  USING ( 
    order_id IN (
      SELECT id FROM orders WHERE user_id = auth.uid()
    )
  );

-- Prevent manual inserts into order_items from the public API
CREATE POLICY "Block manual inserts to order_items"
  ON order_items FOR INSERT
  WITH CHECK ( false );

-- Prevent manual updates and deletes on order_items from the public API
CREATE POLICY "Block manual updates to order_items"
  ON order_items FOR UPDATE
  WITH CHECK ( false );

CREATE POLICY "Block manual deletes from order_items"
  ON order_items FOR DELETE
  USING ( false );

-- Stored Procedure for Checkout Transaction using auth.uid()
CREATE OR REPLACE FUNCTION process_checkout(
  p_items jsonb
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_order_id UUID;
  v_item jsonb;
  v_product RECORD;
  v_user_id UUID;
  v_calculated_total NUMERIC := 0;
BEGIN
  SET search_path = public;
  -- Get the securely authenticated user ID
  v_user_id := auth.uid();

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Cannot process empty order';
  END IF;

  -- 1. Create the order record linked to user with an initial 0 total
  INSERT INTO orders (user_id, total_amount)
  VALUES (v_user_id, 0)
  RETURNING id INTO v_order_id;

  -- 2. Process each item in the parsed JSON array
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    IF (v_item->>'quantity')::INTEGER <= 0 THEN
      RAISE EXCEPTION 'Invalid quantity';
    END IF;

    -- Verify, get price, and decrement stock
    SELECT id, price, stock INTO v_product
    FROM products
    WHERE id = (v_item->>'product_id')::UUID
    FOR UPDATE; -- Lock the row

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Product % not found', v_item->>'product_id';
    END IF;

    IF v_product.stock < (v_item->>'quantity')::INTEGER THEN
      RAISE EXCEPTION 'Insufficient stock for product %', v_item->>'product_id';
    END IF;

    -- Decrement stock
    UPDATE products
    SET stock = stock - (v_item->>'quantity')::INTEGER
    WHERE id = v_product.id;

    -- Accumulate the real total directly from DB prices
    v_calculated_total := v_calculated_total + (v_product.price * (v_item->>'quantity')::INTEGER);

    -- Insert order item
    INSERT INTO order_items (order_id, product_id, quantity, unit_price)
    VALUES (
      v_order_id,
      v_product.id,
      (v_item->>'quantity')::INTEGER,
      v_product.price
    );
  END LOOP;

  -- 3. Update the order with the true mathematically calculated total
  UPDATE orders
  SET total_amount = v_calculated_total
  WHERE id = v_order_id;

  RETURN v_order_id;
END;
$$;

-- Insert Mock Data
INSERT INTO products (name, description, price, stock, image_url) VALUES 
('Fones de Ouvido Sem Fio', 'Fones de ouvido sem fio de alta qualidade com cancelamento de ruído.', 199.99, 50, 'product-images/headfones.webp'),
('Teclado Mecânico', 'Teclado mecânico RGB com switches táteis.', 129.50, 25, 'product-images/keyboard.webp'),
('Mouse Bluetooth', 'Mouse ergonômico sem fio com conectividade perfeita.', 59.90, 100, 'product-images/mouse.webp'),
('Gimbal para Smartphone', 'Estabilizador de 3 eixos para gravação de vídeo suave.', 149.00, 15, 'product-images/gimbal.webp'),
('Monitor 4K 27"', 'Monitor Ultra HD com cores vibrantes e alta taxa de atualização.', 349.99, 10, 'product-images/monitor.webp'),
('Carregador Portátil', 'Power bank de 20.000mAh com carregamento rápido.', 39.99, 200, 'product-images/charger.webp'),
('Cadeira Ergonômica', 'Cadeira de escritório ergonômica com suporte lombar e ajuste 3D.', 899.00, 12, 'product-images/chair.webp'),
('Mochila Tech', 'Mochila inteligente resistente à água com porta USB e zíperes ocultos.', 249.00, 30, 'product-images/backpack.webp'),
('Garrafa Térmica Inteligente', 'Garrafa térmica premium em aço inox com display digital de temperatura.', 89.90, 80, 'product-images/thermos.webp')
