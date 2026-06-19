-- ============================================================================
-- TailorTech - Complete Database Schema
-- Production-ready PostgreSQL schema for Supabase
-- ============================================================================

-- ============================================================================
-- 1. PROFILES TABLE - User profiles linked to Supabase Auth
-- ============================================================================

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  name text NOT NULL,
  phone text,
  avatar_url text,
  bio text,
  address text,
  city text,
  state text,
  postal_code text,
  country text,
  role text DEFAULT 'customer' CHECK (role IN ('customer', 'tailor', 'admin')),
  
  -- Account metadata
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  last_login_at timestamptz,
  is_active boolean DEFAULT true NOT NULL,
  is_verified boolean DEFAULT false NOT NULL,
  verification_token text,
  verification_token_expires_at timestamptz,
  
  -- Tailor-specific fields (for tailors only)
  is_tailor boolean DEFAULT false NOT NULL,
  tailor_bio text,
  tailor_years_experience integer,
  tailor_specialties text[] DEFAULT '{}'::text[],
  tailor_rating numeric(3, 2) DEFAULT 0,
  tailor_total_reviews integer DEFAULT 0,
  tailor_is_available boolean DEFAULT false,
  
  CONSTRAINT profiles_phone_format CHECK (phone IS NULL OR phone ~ '^\d{10}$')
);

CREATE INDEX idx_profiles_email ON profiles(email);
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_profiles_is_tailor ON profiles(is_tailor);
CREATE INDEX idx_profiles_is_active ON profiles(is_active);

-- ============================================================================
-- 2. MEASUREMENTS TABLE - Customer body measurements
-- ============================================================================

CREATE TABLE IF NOT EXISTS measurements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Measurements in cm
  chest numeric(5, 2),
  waist numeric(5, 2),
  hip numeric(5, 2),
  shoulder numeric(5, 2),
  sleeve_length numeric(5, 2),
  inseam numeric(5, 2),
  torso_length numeric(5, 2),
  arm_hole numeric(5, 2),
  
  -- Additional notes
  notes text,
  garment_type text,
  fit_preference text,
  
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  
  CONSTRAINT measurements_positive_values CHECK (
    chest > 0 AND waist > 0 AND hip > 0 AND shoulder > 0 AND 
    sleeve_length > 0 AND inseam > 0 AND torso_length > 0 AND arm_hole > 0
  )
);

CREATE INDEX idx_measurements_customer_id ON measurements(customer_id);
CREATE INDEX idx_measurements_created_at ON measurements(created_at);

-- ============================================================================
-- 3. APPOINTMENTS TABLE - Booking system
-- ============================================================================

CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  tailor_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Appointment details
  title text NOT NULL,
  description text,
  appointment_date date NOT NULL,
  appointment_time time NOT NULL,
  duration_minutes integer DEFAULT 60 NOT NULL CHECK (duration_minutes > 0),
  
  -- Location
  location_type text NOT NULL CHECK (location_type IN ('home', 'shop', 'virtual')),
  location_address text,
  
  -- Status
  status text DEFAULT 'scheduled' NOT NULL CHECK (
    status IN ('scheduled', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show')
  ),
  
  -- Notes
  notes text,
  cancellation_reason text,
  
  -- Timestamps
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  cancelled_at timestamptz,
  completed_at timestamptz,
  
  CONSTRAINT appointment_date_in_future CHECK (
    appointment_date > CURRENT_DATE OR 
    (appointment_date = CURRENT_DATE AND appointment_time > CURRENT_TIME)
  )
);

CREATE INDEX idx_appointments_customer_id ON appointments(customer_id);
CREATE INDEX idx_appointments_tailor_id ON appointments(tailor_id);
CREATE INDEX idx_appointments_status ON appointments(status);
CREATE INDEX idx_appointments_date ON appointments(appointment_date);
CREATE INDEX idx_appointments_created_at ON appointments(created_at);

-- ============================================================================
-- 4. ORDERS TABLE - Tailoring orders (main transactional table)
-- ============================================================================

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  tailor_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  appointment_id uuid REFERENCES appointments(id) ON DELETE SET NULL,
  
  -- Order details
  title text NOT NULL,
  description text,
  service_type text NOT NULL CHECK (
    service_type IN ('alteration', 'stitching', 'repair', 'custom', 'wedding')
  ),
  
  -- Garment details
  garment_type text,
  garment_color text,
  garment_material text,
  garment_size text,
  
  -- Pricing
  base_price numeric(10, 2) NOT NULL CHECK (base_price >= 0),
  discount_percentage numeric(5, 2) DEFAULT 0 CHECK (discount_percentage >= 0 AND discount_percentage <= 100),
  discount_amount numeric(10, 2) GENERATED ALWAYS AS (base_price * discount_percentage / 100) STORED,
  final_price numeric(10, 2) GENERATED ALWAYS AS (base_price - discount_amount) STORED,
  
  -- Payment
  payment_status text DEFAULT 'pending' NOT NULL CHECK (
    payment_status IN ('pending', 'partial', 'completed', 'refunded')
  ),
  paid_amount numeric(10, 2) DEFAULT 0,
  payment_method text,
  
  -- Order status
  status text DEFAULT 'received' NOT NULL CHECK (
    status IN ('received', 'accepted', 'in-progress', 'ready', 'delivered', 'completed', 'cancelled')
  ),
  
  -- Dates
  order_date date DEFAULT CURRENT_DATE NOT NULL,
  estimated_delivery_date date,
  actual_delivery_date date,
  
  -- Notes
  tailor_notes text,
  customer_notes text,
  special_requests text,
  
  -- Timestamps
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  accepted_at timestamptz,
  delivery_date timestamptz,
  
  CONSTRAINT order_dates CHECK (
    estimated_delivery_date IS NULL OR estimated_delivery_date > order_date
  ),
  CONSTRAINT order_prices CHECK (paid_amount <= base_price)
);

CREATE INDEX idx_orders_customer_id ON orders(customer_id);
CREATE INDEX idx_orders_tailor_id ON orders(tailor_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_payment_status ON orders(payment_status);
CREATE INDEX idx_orders_service_type ON orders(service_type);
CREATE INDEX idx_orders_order_date ON orders(order_date);
CREATE INDEX idx_orders_created_at ON orders(created_at);

-- ============================================================================
-- 5. ORDER_ITEMS TABLE - Line items for orders
-- ============================================================================

CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  
  -- Item details
  description text NOT NULL,
  quantity integer DEFAULT 1 NOT NULL CHECK (quantity > 0),
  unit_price numeric(10, 2) NOT NULL CHECK (unit_price >= 0),
  line_total numeric(10, 2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
  
  -- Item metadata
  notes text,
  
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX idx_order_items_order_id ON order_items(order_id);

-- ============================================================================
-- 6. REVIEWS TABLE - Customer reviews for tailors
-- ============================================================================

CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  tailor_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  order_id uuid REFERENCES orders(id) ON DELETE SET NULL,
  
  -- Review content
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title text,
  comment text,
  
  -- Review aspects
  quality_rating integer CHECK (quality_rating >= 1 AND quality_rating <= 5),
  timeliness_rating integer CHECK (timeliness_rating >= 1 AND timeliness_rating <= 5),
  communication_rating integer CHECK (communication_rating >= 1 AND communication_rating <= 5),
  
  -- Verification
  is_verified boolean DEFAULT false,
  is_helpful_count integer DEFAULT 0,
  
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  
  CONSTRAINT one_review_per_order UNIQUE (customer_id, order_id)
);

CREATE INDEX idx_reviews_tailor_id ON reviews(tailor_id);
CREATE INDEX idx_reviews_customer_id ON reviews(customer_id);
CREATE INDEX idx_reviews_rating ON reviews(rating);
CREATE INDEX idx_reviews_created_at ON reviews(created_at);

-- ============================================================================
-- 7. PAYMENTS TABLE - Payment transaction tracking
-- ============================================================================

CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  customer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Payment details
  amount numeric(10, 2) NOT NULL CHECK (amount > 0),
  payment_method text NOT NULL CHECK (payment_method IN ('card', 'upi', 'bank_transfer', 'cash')),
  transaction_id text,
  
  -- Payment status
  status text DEFAULT 'pending' NOT NULL CHECK (
    status IN ('pending', 'processing', 'completed', 'failed', 'refunded')
  ),
  
  -- Refund tracking
  refund_amount numeric(10, 2) DEFAULT 0 CHECK (refund_amount >= 0),
  refund_reason text,
  refunded_at timestamptz,
  
  -- Timestamps
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  completed_at timestamptz,
  
  CONSTRAINT refund_amount_le_payment CHECK (refund_amount <= amount)
);

CREATE INDEX idx_payments_order_id ON payments(order_id);
CREATE INDEX idx_payments_customer_id ON payments(customer_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_created_at ON payments(created_at);

-- ============================================================================
-- 8. NOTIFICATIONS TABLE - User notifications
-- ============================================================================

CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Notification details
  type text NOT NULL CHECK (
    type IN ('order_update', 'appointment', 'review', 'message', 'promotion', 'system')
  ),
  title text NOT NULL,
  message text NOT NULL,
  related_id uuid,
  related_type text,
  
  -- Read status
  is_read boolean DEFAULT false NOT NULL,
  read_at timestamptz,
  
  -- Timestamps
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  
  CONSTRAINT notification_read CHECK (
    (is_read = false AND read_at IS NULL) OR (is_read = true AND read_at IS NOT NULL)
  )
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at);

-- ============================================================================
-- 9. MESSAGES TABLE - Chat between customers and tailors
-- ============================================================================

CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  recipient_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  order_id uuid REFERENCES orders(id) ON DELETE SET NULL,
  
  -- Message content
  content text NOT NULL,
  message_type text DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'file')),
  
  -- File attachment (for non-text messages)
  attachment_url text,
  attachment_name text,
  
  -- Read status
  is_read boolean DEFAULT false NOT NULL,
  read_at timestamptz,
  
  -- Timestamps
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX idx_messages_sender_id ON messages(sender_id);
CREATE INDEX idx_messages_recipient_id ON messages(recipient_id);
CREATE INDEX idx_messages_order_id ON messages(order_id);
CREATE INDEX idx_messages_created_at ON messages(created_at);
CREATE INDEX idx_messages_conversation ON messages(sender_id, recipient_id);

-- ============================================================================
-- 10. AI_INTERACTIONS TABLE - AI style recommendations
-- ============================================================================

CREATE TABLE IF NOT EXISTS ai_interactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- AI interaction details
  interaction_type text NOT NULL CHECK (
    interaction_type IN ('style_recommendation', 'measurement_analysis', 'garment_suggestion', 'trend_info')
  ),
  
  -- Input/Output
  user_input text,
  ai_response text,
  
  -- Metadata
  model_used text,
  tokens_used integer,
  
  -- Timestamps
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX idx_ai_interactions_user_id ON ai_interactions(user_id);
CREATE INDEX idx_ai_interactions_type ON ai_interactions(interaction_type);
CREATE INDEX idx_ai_interactions_created_at ON ai_interactions(created_at);

-- ============================================================================
-- 11. AUDIT_LOG TABLE - System audit trail
-- ============================================================================

CREATE TABLE IF NOT EXISTS audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  
  -- Action details
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid,
  changes jsonb,
  
  -- Metadata
  ip_address inet,
  user_agent text,
  
  created_at timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX idx_audit_log_user_id ON audit_log(user_id);
CREATE INDEX idx_audit_log_entity ON audit_log(entity_type, entity_id);
CREATE INDEX idx_audit_log_action ON audit_log(action);
CREATE INDEX idx_audit_log_created_at ON audit_log(created_at);

-- ============================================================================
-- 12. SETTINGS TABLE - System and user settings
-- ============================================================================

CREATE TABLE IF NOT EXISTS settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Setting key-value pairs
  setting_key text NOT NULL,
  setting_value jsonb,
  
  -- Metadata
  is_public boolean DEFAULT false,
  
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  
  CONSTRAINT unique_user_setting UNIQUE (user_id, setting_key)
);

CREATE INDEX idx_settings_user_id ON settings(user_id);
CREATE INDEX idx_settings_key ON settings(setting_key);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE measurements ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- PROFILES RLS POLICIES
-- ============================================================================

-- Users can view their own profile
CREATE POLICY profiles_view_own ON profiles
  FOR SELECT
  USING (auth.uid() = id);

-- Users can view public tailor profiles
CREATE POLICY profiles_view_public_tailors ON profiles
  FOR SELECT
  USING (is_tailor = true AND is_active = true);

-- Users can update their own profile
CREATE POLICY profiles_update_own ON profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ============================================================================
-- MEASUREMENTS RLS POLICIES
-- ============================================================================

-- Customers can view their own measurements
CREATE POLICY measurements_view_own ON measurements
  FOR SELECT
  USING (customer_id = auth.uid());

-- Tailors can view measurements of their customers
CREATE POLICY measurements_view_tailor ON measurements
  FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM orders 
    WHERE orders.customer_id = measurements.customer_id 
    AND orders.tailor_id = auth.uid()
  ));

-- Customers can insert their own measurements
CREATE POLICY measurements_insert_own ON measurements
  FOR INSERT
  WITH CHECK (customer_id = auth.uid());

-- Customers can update their own measurements
CREATE POLICY measurements_update_own ON measurements
  FOR UPDATE
  USING (customer_id = auth.uid())
  WITH CHECK (customer_id = auth.uid());

-- ============================================================================
-- APPOINTMENTS RLS POLICIES
-- ============================================================================

-- Customers can view their own appointments
CREATE POLICY appointments_view_own ON appointments
  FOR SELECT
  USING (customer_id = auth.uid());

-- Tailors can view their own appointments
CREATE POLICY appointments_view_tailor ON appointments
  FOR SELECT
  USING (tailor_id = auth.uid());

-- Customers can insert appointments
CREATE POLICY appointments_insert_customer ON appointments
  FOR INSERT
  WITH CHECK (customer_id = auth.uid());

-- Customers can update their own appointments
CREATE POLICY appointments_update_customer ON appointments
  FOR UPDATE
  USING (customer_id = auth.uid())
  WITH CHECK (customer_id = auth.uid());

-- Tailors can update appointments
CREATE POLICY appointments_update_tailor ON appointments
  FOR UPDATE
  USING (tailor_id = auth.uid())
  WITH CHECK (tailor_id = auth.uid());

-- ============================================================================
-- ORDERS RLS POLICIES
-- ============================================================================

-- Customers can view their own orders
CREATE POLICY orders_view_customer ON orders
  FOR SELECT
  USING (customer_id = auth.uid());

-- Tailors can view their orders
CREATE POLICY orders_view_tailor ON orders
  FOR SELECT
  USING (tailor_id = auth.uid());

-- Customers can insert orders
CREATE POLICY orders_insert_customer ON orders
  FOR INSERT
  WITH CHECK (customer_id = auth.uid());

-- Customers can update their own orders
CREATE POLICY orders_update_customer ON orders
  FOR UPDATE
  USING (customer_id = auth.uid())
  WITH CHECK (customer_id = auth.uid());

-- Tailors can update orders
CREATE POLICY orders_update_tailor ON orders
  FOR UPDATE
  USING (tailor_id = auth.uid())
  WITH CHECK (tailor_id = auth.uid());

-- ============================================================================
-- ORDER_ITEMS RLS POLICIES
-- ============================================================================

-- Users can view order items of their orders
CREATE POLICY order_items_view ON order_items
  FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM orders 
    WHERE orders.id = order_items.order_id 
    AND (orders.customer_id = auth.uid() OR orders.tailor_id = auth.uid())
  ));

-- Tailors can insert order items
CREATE POLICY order_items_insert ON order_items
  FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM orders 
    WHERE orders.id = order_items.order_id 
    AND orders.tailor_id = auth.uid()
  ));

-- ============================================================================
-- REVIEWS RLS POLICIES
-- ============================================================================

-- Anyone can view reviews
CREATE POLICY reviews_view ON reviews
  FOR SELECT
  USING (true);

-- Customers can create reviews
CREATE POLICY reviews_insert ON reviews
  FOR INSERT
  WITH CHECK (customer_id = auth.uid());

-- Customers can update their own reviews
CREATE POLICY reviews_update ON reviews
  FOR UPDATE
  USING (customer_id = auth.uid())
  WITH CHECK (customer_id = auth.uid());

-- ============================================================================
-- PAYMENTS RLS POLICIES
-- ============================================================================

-- Customers can view their payments
CREATE POLICY payments_view_customer ON payments
  FOR SELECT
  USING (customer_id = auth.uid());

-- Tailors can view payments for their orders
CREATE POLICY payments_view_tailor ON payments
  FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM orders 
    WHERE orders.id = payments.order_id 
    AND orders.tailor_id = auth.uid()
  ));

-- System can insert payments
CREATE POLICY payments_insert ON payments
  FOR INSERT
  WITH CHECK (customer_id = auth.uid());

-- ============================================================================
-- NOTIFICATIONS RLS POLICIES
-- ============================================================================

-- Users can view their own notifications
CREATE POLICY notifications_view_own ON notifications
  FOR SELECT
  USING (user_id = auth.uid());

-- Users can update their own notifications
CREATE POLICY notifications_update_own ON notifications
  FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ============================================================================
-- MESSAGES RLS POLICIES
-- ============================================================================

-- Users can view messages they are involved in
CREATE POLICY messages_view ON messages
  FOR SELECT
  USING (sender_id = auth.uid() OR recipient_id = auth.uid());

-- Users can send messages
CREATE POLICY messages_insert ON messages
  FOR INSERT
  WITH CHECK (sender_id = auth.uid());

-- Users can mark their received messages as read
CREATE POLICY messages_update ON messages
  FOR UPDATE
  USING (recipient_id = auth.uid())
  WITH CHECK (recipient_id = auth.uid());

-- ============================================================================
-- AI_INTERACTIONS RLS POLICIES
-- ============================================================================

-- Users can view their own AI interactions
CREATE POLICY ai_interactions_view_own ON ai_interactions
  FOR SELECT
  USING (user_id = auth.uid());

-- Users can insert AI interactions
CREATE POLICY ai_interactions_insert_own ON ai_interactions
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- ============================================================================
-- AUDIT_LOG RLS POLICIES
-- ============================================================================

-- Only admins can view audit logs
-- (This would typically be enforced via a role check)
CREATE POLICY audit_log_view ON audit_log
  FOR SELECT
  USING (auth.jwt() ->> 'role' = 'admin');

-- ============================================================================
-- SETTINGS RLS POLICIES
-- ============================================================================

-- Users can view their own settings
CREATE POLICY settings_view_own ON settings
  FOR SELECT
  USING (user_id = auth.uid());

-- Users can update their own settings
CREATE POLICY settings_update_own ON settings
  FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Users can insert settings
CREATE POLICY settings_insert_own ON settings
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- ============================================================================
-- FUNCTIONS
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- Update updated_at for profiles
CREATE TRIGGER profiles_update_timestamp
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Update updated_at for measurements
CREATE TRIGGER measurements_update_timestamp
  BEFORE UPDATE ON measurements
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Update updated_at for appointments
CREATE TRIGGER appointments_update_timestamp
  BEFORE UPDATE ON appointments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Update updated_at for orders
CREATE TRIGGER orders_update_timestamp
  BEFORE UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Update updated_at for order_items
CREATE TRIGGER order_items_update_timestamp
  BEFORE UPDATE ON order_items
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Update updated_at for reviews
CREATE TRIGGER reviews_update_timestamp
  BEFORE UPDATE ON reviews
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Update updated_at for payments
CREATE TRIGGER payments_update_timestamp
  BEFORE UPDATE ON payments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Update updated_at for messages
CREATE TRIGGER messages_update_timestamp
  BEFORE UPDATE ON messages
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Update updated_at for ai_interactions
CREATE TRIGGER ai_interactions_update_timestamp
  BEFORE UPDATE ON ai_interactions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Update updated_at for settings
CREATE TRIGGER settings_update_timestamp
  BEFORE UPDATE ON settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- DATABASE INITIALIZATION COMPLETE
-- ============================================================================
-- Schema created successfully with:
-- - 12 tables
-- - Row Level Security (RLS) enabled on all tables
-- - Security policies for data isolation
-- - Indexes for performance optimization
-- - Triggers for automatic timestamp updates
-- - Constraints for data integrity
--
-- Next steps:
-- 1. Enable RLS policies via Supabase dashboard
-- 2. Create service role exceptions if needed
-- 3. Run migrations for any application-specific updates
-- ============================================================================
