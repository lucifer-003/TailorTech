-- ============================================================================
-- TailorTech Phase 2 - Customer Platform and Booking System
-- Run after sql/tailortech_schema.sql.
-- ============================================================================

CREATE TABLE IF NOT EXISTS customer_addresses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  label text DEFAULT 'Home' NOT NULL,
  recipient_name text NOT NULL,
  phone text NOT NULL,
  line1 text NOT NULL,
  line2 text,
  city text NOT NULL,
  state text NOT NULL,
  postal_code text NOT NULL,
  country text DEFAULT 'India' NOT NULL,
  instructions text,
  is_default boolean DEFAULT false NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,

  CONSTRAINT customer_addresses_phone_format CHECK (phone ~ '^\d{10}$')
);

CREATE INDEX IF NOT EXISTS idx_customer_addresses_customer_id ON customer_addresses(customer_id);
CREATE INDEX IF NOT EXISTS idx_customer_addresses_is_default ON customer_addresses(customer_id, is_default);

ALTER TABLE customer_addresses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS customer_addresses_view_own ON customer_addresses;
CREATE POLICY customer_addresses_view_own ON customer_addresses
  FOR SELECT
  USING (customer_id = auth.uid());

DROP POLICY IF EXISTS customer_addresses_insert_own ON customer_addresses;
CREATE POLICY customer_addresses_insert_own ON customer_addresses
  FOR INSERT
  WITH CHECK (customer_id = auth.uid());

DROP POLICY IF EXISTS customer_addresses_update_own ON customer_addresses;
CREATE POLICY customer_addresses_update_own ON customer_addresses
  FOR UPDATE
  USING (customer_id = auth.uid())
  WITH CHECK (customer_id = auth.uid());

DROP POLICY IF EXISTS customer_addresses_delete_own ON customer_addresses;
CREATE POLICY customer_addresses_delete_own ON customer_addresses
  FOR DELETE
  USING (customer_id = auth.uid());

DROP TRIGGER IF EXISTS customer_addresses_update_timestamp ON customer_addresses;
CREATE TRIGGER customer_addresses_update_timestamp
  BEFORE UPDATE ON customer_addresses
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS order_number text UNIQUE;

CREATE INDEX IF NOT EXISTS idx_orders_order_number ON orders(order_number);

CREATE TABLE IF NOT EXISTS order_reference_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  customer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  file_url text NOT NULL,
  file_path text NOT NULL,
  file_name text,
  created_at timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_order_reference_images_order_id ON order_reference_images(order_id);
CREATE INDEX IF NOT EXISTS idx_order_reference_images_customer_id ON order_reference_images(customer_id);

ALTER TABLE order_reference_images ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS order_reference_images_view_own ON order_reference_images;
CREATE POLICY order_reference_images_view_own ON order_reference_images
  FOR SELECT
  USING (customer_id = auth.uid());

DROP POLICY IF EXISTS order_reference_images_insert_own ON order_reference_images;
CREATE POLICY order_reference_images_insert_own ON order_reference_images
  FOR INSERT
  WITH CHECK (customer_id = auth.uid());

DROP POLICY IF EXISTS order_reference_images_delete_own ON order_reference_images;
CREATE POLICY order_reference_images_delete_own ON order_reference_images
  FOR DELETE
  USING (customer_id = auth.uid());

-- Storage buckets used by Phase 2 uploads.
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('order-references', 'order-references', true)
ON CONFLICT (id) DO NOTHING;
