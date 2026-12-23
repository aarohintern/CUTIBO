-- Cutibo database schema (PostgreSQL). Safe to run more than once.

CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  phone         VARCHAR(20),
  role          VARCHAR(10) NOT NULL DEFAULT 'customer' CHECK (role IN ('customer','staff','admin')),
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  last_seen     TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS categories (
  id    SERIAL PRIMARY KEY,
  name  VARCHAR(100) NOT NULL UNIQUE,
  slug  VARCHAR(150) NOT NULL UNIQUE,
  image TEXT
);

CREATE TABLE IF NOT EXISTS products (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(200) NOT NULL,
  slug        VARCHAR(250) NOT NULL UNIQUE,
  description TEXT,
  price       NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  mrp         NUMERIC(10,2) CHECK (mrp >= 0),
  category_id INT NOT NULL REFERENCES categories(id),
  images      TEXT[] NOT NULL DEFAULT '{}',
  sizes       TEXT[] NOT NULL DEFAULT '{}',
  age_group   VARCHAR(50),
  stock       INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
  is_trending BOOLEAN NOT NULL DEFAULT FALSE,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  sold_count  INT NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);

CREATE TABLE IF NOT EXISTS coupons (
  id           SERIAL PRIMARY KEY,
  code         VARCHAR(30) NOT NULL UNIQUE,
  type         VARCHAR(10) NOT NULL CHECK (type IN ('percent','flat')),
  value        NUMERIC(10,2) NOT NULL CHECK (value > 0),
  min_order    NUMERIC(10,2) NOT NULL DEFAULT 0,
  max_discount NUMERIC(10,2),
  expires_at   TIMESTAMPTZ,
  usage_limit  INT,
  used_count   INT NOT NULL DEFAULT 0,
  is_active    BOOLEAN NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id               SERIAL PRIMARY KEY,
  order_no         VARCHAR(30) NOT NULL UNIQUE,
  user_id          INT NOT NULL REFERENCES users(id),
  shipping_address JSONB NOT NULL,
  subtotal         NUMERIC(10,2) NOT NULL,
  discount         NUMERIC(10,2) NOT NULL DEFAULT 0,
  shipping         NUMERIC(10,2) NOT NULL DEFAULT 0,
  total            NUMERIC(10,2) NOT NULL,
  coupon_code      VARCHAR(30),
  payment_method   VARCHAR(10) NOT NULL DEFAULT 'cod' CHECK (payment_method IN ('cod','online')),
  payment_status   VARCHAR(10) NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending','paid','failed')),
  status           VARCHAR(12) NOT NULL DEFAULT 'placed' CHECK (status IN ('placed','confirmed','shipped','delivered','cancelled')),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);

CREATE TABLE IF NOT EXISTS order_items (
  id         SERIAL PRIMARY KEY,
  order_id   INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INT NOT NULL REFERENCES products(id),
  name       VARCHAR(200) NOT NULL,  -- copied at purchase time
  image      TEXT,
  size       VARCHAR(20),
  price      NUMERIC(10,2) NOT NULL, -- price at purchase time
  qty        INT NOT NULL CHECK (qty > 0)
);

-- Admin-managed content
CREATE TABLE IF NOT EXISTS banners (
  id SERIAL PRIMARY KEY, title VARCHAR(200), image TEXT NOT NULL, link TEXT,
  position VARCHAR(30) NOT NULL DEFAULT 'home-hero', sort_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS offers (
  id SERIAL PRIMARY KEY, title VARCHAR(200) NOT NULL, description TEXT, badge VARCHAR(50),
  starts_at TIMESTAMPTZ, ends_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS gallery_images (
  id SERIAL PRIMARY KEY, image TEXT NOT NULL, caption VARCHAR(200), sort_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS visual_assets (
  id SERIAL PRIMARY KEY, key VARCHAR(50) NOT NULL UNIQUE, label VARCHAR(100), url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
