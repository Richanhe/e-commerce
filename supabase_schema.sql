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

-- Create a type for the array of items we pass to the RPC
CREATE TYPE order_item_input AS (
  product_id UUID,
  quantity INTEGER,
  unit_price NUMERIC
);

-- Stored Procedure for Checkout Transaction using auth.uid()
CREATE OR REPLACE FUNCTION process_checkout(
  p_total_amount NUMERIC,
  p_items jsonb
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_order_id UUID;
  v_item jsonb;
  v_product_stock INTEGER;
  v_user_id UUID;
BEGIN
  -- Get the securely authenticated user ID
  v_user_id := auth.uid();

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- 1. Create the order record linked to user
  INSERT INTO orders (user_id, total_amount)
  VALUES (v_user_id, p_total_amount)
  RETURNING id INTO v_order_id;

  -- 2. Process each item in the parsed JSON array
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    -- Verify and decrement stock
    SELECT stock INTO v_product_stock
    FROM products
    WHERE id = (v_item->>'product_id')::UUID
    FOR UPDATE; -- Lock the row

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Product % not found', v_item->>'product_id';
    END IF;

    IF v_product_stock < (v_item->>'quantity')::INTEGER THEN
      RAISE EXCEPTION 'Insufficient stock for product %', v_item->>'product_id';
    END IF;

    -- Decrement stock
    UPDATE products
    SET stock = stock - (v_item->>'quantity')::INTEGER
    WHERE id = (v_item->>'product_id')::UUID;

    -- Insert order item
    INSERT INTO order_items (order_id, product_id, quantity, unit_price)
    VALUES (
      v_order_id,
      (v_item->>'product_id')::UUID,
      (v_item->>'quantity')::INTEGER,
      (v_item->>'unit_price')::NUMERIC
    );
  END LOOP;

  RETURN v_order_id;
END;
$$;

-- Insert Mock Data
INSERT INTO products (name, description, price, stock, image_url) VALUES 
('Wireless Headphones Pro', 'High-quality noise-canceling wireless headphones.', 199.99, 50, 'product-images/headfones.webp'),
('Mechanical Keyboard', 'RGB mechanical keyboard with tactile switches.', 129.50, 25, 'product-images/keyboard.webp'),
('Bluetooth Mouse', 'Ergonomic wireless mouse with seamless connectivity.', 59.90, 100, 'product-images/mouse.webp'),
('Smartphone Gimbal', '3-axis stabilizer for smooth video recording.', 149.00, 15, 'product-images/gimbal.webp'),
('4K Monitor 27"', 'Ultra HD monitor with vibrant colors and fast refresh rate.', 349.99, 10, 'product-images/monitor.webp'),
('Portable Charger', '20,000mAh power bank with fast charging.', 39.99, 200, 'product-images/charger.webp'),
('Ergonomic Chair Pro', 'Cadeira de escritório ergonômica com suporte lombar e ajuste 3D.', 899.00, 12, 'product-images/chair.webp'),
('Smart Desk Lamp', 'Luminária LED minimalista com controle de temperatura de cor.', 129.90, 45, 'product-images/lamp.webp'),
('Tech Backpack', 'Mochila inteligente resistente à água com porta USB e zíperes ocultos.', 249.00, 30, 'product-images/backpack.webp'),
('Smart Thermos', 'Garrafa térmica premium em aço inox com display digital de temperatura.', 89.90, 80, 'product-images/thermos.webp'),
('Leather Organizer', 'Organizador de couro legítimo para cabos, carregadores e pequenos acessórios.', 45.00, 150, 'product-images/organizer.webp'),
('Monitor Arm', 'Suporte articulado a gás de alumínio para monitor, ergonomia perfeita.', 199.90, 20, 'product-images/monitor_arm.webp');
