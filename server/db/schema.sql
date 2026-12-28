
-- The products table. Run with: npm run db:setup
-- "IF NOT EXISTS" means running it again is safe and won't erase anything.
 
CREATE TABLE IF NOT EXISTS products (
  id          SERIAL PRIMARY KEY,                 -- 1, 2, 3... assigned by the database
  etsy_title  TEXT NOT NULL UNIQUE,               -- full Etsy title, used to match products on re-import
  name        TEXT NOT NULL,                      -- short display name
  category    TEXT NOT NULL,
  price_cents INTEGER NOT NULL CHECK (price_cents >= 0),  -- $23.99 is stored as 2399 (no rounding errors)
  description TEXT NOT NULL DEFAULT '',
  image       TEXT NOT NULL DEFAULT '',           -- main photo URL
  images      TEXT[] NOT NULL DEFAULT '{}',       -- all photo URLs
  options     JSONB NOT NULL DEFAULT '[]',        -- e.g. [{"name":"Size","values":["S","M","L"]}]
  etsy_url    TEXT NOT NULL DEFAULT '',
  featured    BOOLEAN NOT NULL DEFAULT false,
  active      BOOLEAN NOT NULL DEFAULT true,      -- false = hidden from the shop (no longer on Etsy)
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
 
CREATE INDEX IF NOT EXISTS products_category_idx ON products (category);
 