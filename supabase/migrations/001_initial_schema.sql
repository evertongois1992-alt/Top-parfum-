-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ========================
-- PROFILES
-- ========================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'customer' CHECK (role IN ('customer', 'editor', 'admin')),
  phone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_select_own" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- ========================
-- BRANDS
-- ========================
CREATE TABLE IF NOT EXISTS brands (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  logo_url TEXT,
  description TEXT,
  country TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE brands ENABLE ROW LEVEL SECURITY;
CREATE POLICY "brands_public_read" ON brands FOR SELECT USING (true);
CREATE POLICY "brands_admin_write" ON brands FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','editor'))
);

-- ========================
-- OLFACTORY FAMILIES
-- ========================
CREATE TABLE IF NOT EXISTS olfactory_families (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  icon TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE olfactory_families ENABLE ROW LEVEL SECURITY;
CREATE POLICY "families_public_read" ON olfactory_families FOR SELECT USING (true);
CREATE POLICY "families_admin_write" ON olfactory_families FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','editor'))
);

-- ========================
-- NOTES
-- ========================
CREATE TABLE IF NOT EXISTS notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  category TEXT CHECK (category IN ('top', 'heart', 'base', 'general')),
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "notes_public_read" ON notes FOR SELECT USING (true);
CREATE POLICY "notes_admin_write" ON notes FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','editor'))
);

-- ========================
-- OCCASIONS
-- ========================
CREATE TABLE IF NOT EXISTS occasions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  icon TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE occasions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "occasions_public_read" ON occasions FOR SELECT USING (true);
CREATE POLICY "occasions_admin_write" ON occasions FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','editor'))
);

-- ========================
-- PRODUCTS
-- ========================
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  brand_id UUID REFERENCES brands(id),
  family_id UUID REFERENCES olfactory_families(id),
  description TEXT,
  short_description TEXT,
  gender TEXT DEFAULT 'unisex' CHECK (gender IN ('male', 'female', 'unisex')),
  price DECIMAL(10,2) NOT NULL DEFAULT 0,
  compare_at_price DECIMAL(10,2),
  cost_price DECIMAL(10,2),
  stock INTEGER DEFAULT 0,
  sku TEXT,
  weight_g INTEGER DEFAULT 50,
  volume_ml INTEGER,
  concentration TEXT,
  image_url TEXT,
  images JSONB DEFAULT '[]',
  is_active BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  fragrantica_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "products_public_read" ON products FOR SELECT USING (is_active = true);
CREATE POLICY "products_admin_all" ON products FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','editor'))
);

-- ========================
-- PRODUCT NOTES
-- ========================
CREATE TABLE IF NOT EXISTS product_notes (
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  note_id UUID REFERENCES notes(id) ON DELETE CASCADE,
  position TEXT DEFAULT 'general' CHECK (position IN ('top', 'heart', 'base', 'general')),
  PRIMARY KEY (product_id, note_id)
);

ALTER TABLE product_notes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "product_notes_public_read" ON product_notes FOR SELECT USING (true);
CREATE POLICY "product_notes_admin_write" ON product_notes FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','editor'))
);

-- ========================
-- PRODUCT OCCASIONS
-- ========================
CREATE TABLE IF NOT EXISTS product_occasions (
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  occasion_id UUID REFERENCES occasions(id) ON DELETE CASCADE,
  PRIMARY KEY (product_id, occasion_id)
);

ALTER TABLE product_occasions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "product_occasions_public_read" ON product_occasions FOR SELECT USING (true);
CREATE POLICY "product_occasions_admin_write" ON product_occasions FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','editor'))
);

-- ========================
-- REVIEWS
-- ========================
CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  rating INTEGER CHECK (rating BETWEEN 1 AND 5),
  title TEXT,
  body TEXT,
  is_approved BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "reviews_public_approved" ON reviews FOR SELECT USING (is_approved = true);
CREATE POLICY "reviews_user_own" ON reviews FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "reviews_admin_all" ON reviews FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','editor'))
);

-- ========================
-- ADDRESSES
-- ========================
CREATE TABLE IF NOT EXISTS addresses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  label TEXT DEFAULT 'home',
  full_name TEXT,
  street TEXT,
  number TEXT,
  complement TEXT,
  neighborhood TEXT,
  city TEXT,
  state TEXT,
  zip_code TEXT,
  country TEXT DEFAULT 'BR',
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "addresses_user_own" ON addresses FOR ALL USING (auth.uid() = user_id);

-- ========================
-- COUPONS
-- ========================
CREATE TABLE IF NOT EXISTS coupons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT NOT NULL UNIQUE,
  type TEXT DEFAULT 'percent' CHECK (type IN ('percent', 'fixed')),
  value DECIMAL(10,2) NOT NULL,
  min_order DECIMAL(10,2) DEFAULT 0,
  max_uses INTEGER,
  current_uses INTEGER DEFAULT 0,
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "coupons_public_read" ON coupons FOR SELECT USING (is_active = true);
CREATE POLICY "coupons_admin_all" ON coupons FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','editor'))
);

-- ========================
-- ORDERS
-- ========================
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending','paid','processing','shipped','delivered','cancelled','refunded')),
  payment_method TEXT CHECK (payment_method IN ('stripe','mercadopago','pix')),
  payment_status TEXT DEFAULT 'pending',
  payment_id TEXT,
  subtotal DECIMAL(10,2) NOT NULL,
  shipping_cost DECIMAL(10,2) DEFAULT 0,
  discount DECIMAL(10,2) DEFAULT 0,
  total DECIMAL(10,2) NOT NULL,
  coupon_code TEXT,
  shipping_address JSONB,
  shipping_method TEXT,
  tracking_code TEXT,
  notes TEXT,
  customer_email TEXT,
  customer_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "orders_user_own" ON orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "orders_user_insert" ON orders FOR INSERT WITH CHECK (true);
CREATE POLICY "orders_admin_all" ON orders FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','editor'))
);

-- ========================
-- ORDER ITEMS
-- ========================
CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  product_image TEXT,
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  total_price DECIMAL(10,2) NOT NULL
);

ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "order_items_user_own" ON order_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM orders WHERE id = order_id AND user_id = auth.uid())
);
CREATE POLICY "order_items_insert" ON order_items FOR INSERT WITH CHECK (true);
CREATE POLICY "order_items_admin_all" ON order_items FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','editor'))
);

-- ========================
-- WISHLISTS
-- ========================
CREATE TABLE IF NOT EXISTS wishlists (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, product_id)
);

ALTER TABLE wishlists ENABLE ROW LEVEL SECURITY;
CREATE POLICY "wishlists_user_own" ON wishlists FOR ALL USING (auth.uid() = user_id);

-- ========================
-- VIEW: products_with_rating
-- ========================
CREATE OR REPLACE VIEW products_with_rating AS
SELECT
  p.*,
  b.name AS brand_name,
  b.slug AS brand_slug,
  f.name AS family_name,
  f.slug AS family_slug,
  COALESCE(AVG(r.rating), 0)::NUMERIC(3,1) AS avg_rating,
  COUNT(r.id) AS review_count
FROM products p
LEFT JOIN brands b ON p.brand_id = b.id
LEFT JOIN olfactory_families f ON p.family_id = f.id
LEFT JOIN reviews r ON r.product_id = p.id AND r.is_approved = true
WHERE p.is_active = true
GROUP BY p.id, b.name, b.slug, f.name, f.slug;

-- ========================
-- TRIGGERS
-- ========================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS products_updated_at ON products;
CREATE TRIGGER products_updated_at BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS orders_updated_at ON orders;
CREATE TRIGGER orders_updated_at BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ========================
-- SEED DATA
-- ========================
INSERT INTO olfactory_families (name, slug, description, icon) VALUES
('Floral', 'floral', 'Fragrâncias com flores no coração', '🌸'),
('Oriental', 'oriental', 'Quente, exótico e sensual', '🌙'),
('Amadeirado', 'amadeirado', 'Sândalos, cedro e patchouli', '🌲'),
('Fresco', 'fresco', 'Aquático, cítrico e limpo', '💧'),
('Fougère', 'fougere', 'Lavanda, musgo e cumarina', '🌿'),
('Chypre', 'chypre', 'Bergamota, musgo e labdanum', '🍃'),
('Gourmand', 'gourmand', 'Baunilha, caramelo e doces', '🍰'),
('Aromático', 'aromatico', 'Ervas, especiarias e frescor', '🌿'),
('Cítrico', 'citrico', 'Limão, bergamota e laranja', '🍋')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO occasions (name, slug, description, icon) VALUES
('Dia a dia', 'dia-a-dia', 'Para uso diário', '☀️'),
('Trabalho', 'trabalho', 'Profissional e discreto', '💼'),
('Romântico', 'romantico', 'Sedutor e íntimo', '❤️'),
('Noite', 'noite', 'Marcante para noites especiais', '🌙'),
('Esporte', 'esporte', 'Fresco e energizante', '⚽'),
('Casual', 'casual', 'Descontraído e versátil', '👕'),
('Formal', 'formal', 'Elegante e sofisticado', '🎩'),
('Verão', 'verao', 'Leve para dias quentes', '🏖️')
ON CONFLICT (slug) DO NOTHING;
