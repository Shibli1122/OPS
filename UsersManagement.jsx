-- =====================================================================
-- AL FAROOQ OPTICS - POS & INVENTORY DATABASE SCHEMA (SQLite)
-- =====================================================================

PRAGMA foreign_keys = ON;

-- ---------------------------------------------------------------------
-- USERS (Owner / Worker roles)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  username      TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name     TEXT NOT NULL,
  role          TEXT NOT NULL CHECK(role IN ('owner','worker')),
  is_active     INTEGER NOT NULL DEFAULT 1,
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ---------------------------------------------------------------------
-- SUPPLIERS (frame suppliers & optical labs)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS suppliers (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  type          TEXT NOT NULL CHECK(type IN ('frame_supplier','optical_lab','contact_lens_supplier','other')),
  contact_person TEXT,
  phone         TEXT,
  email         TEXT,
  address       TEXT,
  notes         TEXT,
  is_active     INTEGER NOT NULL DEFAULT 1,
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ---------------------------------------------------------------------
-- FRAMES
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS frames (
  id              TEXT PRIMARY KEY,
  barcode         TEXT UNIQUE,
  brand           TEXT NOT NULL,
  model_number    TEXT NOT NULL,
  color           TEXT,
  size            TEXT,
  cost_price      REAL NOT NULL DEFAULT 0,
  selling_price   REAL NOT NULL DEFAULT 0,
  stock_quantity  INTEGER NOT NULL DEFAULT 0,
  low_stock_threshold INTEGER NOT NULL DEFAULT 3,
  supplier_id     TEXT REFERENCES suppliers(id),
  is_active       INTEGER NOT NULL DEFAULT 1,
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ---------------------------------------------------------------------
-- LENSES (stock & custom: SV, Bifocal, Progressive)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS lenses (
  id              TEXT PRIMARY KEY,
  barcode         TEXT UNIQUE,
  lens_type       TEXT NOT NULL CHECK(lens_type IN ('Single Vision','Bifocal','Progressive')),
  material        TEXT NOT NULL CHECK(material IN ('Plastic','Glass','Hi-Index','Polycarbonate')),
  coating         TEXT,                 -- e.g. 'Anti-glare', 'Blue-cut', 'Anti-glare+Blue-cut', 'None'
  brand           TEXT,
  sph             TEXT,                 -- stored as text to allow ranges e.g. "-2.00 to +2.00" for stock lenses
  cyl             TEXT,
  axis            TEXT,
  is_custom       INTEGER NOT NULL DEFAULT 0,   -- 0 = stock lens, 1 = made-to-order/custom
  cost_price      REAL NOT NULL DEFAULT 0,
  selling_price   REAL NOT NULL DEFAULT 0,
  stock_quantity  INTEGER NOT NULL DEFAULT 0,
  low_stock_threshold INTEGER NOT NULL DEFAULT 3,
  supplier_id     TEXT REFERENCES suppliers(id),
  is_active       INTEGER NOT NULL DEFAULT 1,
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ---------------------------------------------------------------------
-- CONTACT LENSES
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS contact_lenses (
  id              TEXT PRIMARY KEY,
  barcode         TEXT UNIQUE,
  brand           TEXT NOT NULL,
  type            TEXT NOT NULL CHECK(type IN ('Daily','Monthly','Weekly','Yearly')),
  power           TEXT,
  bc              TEXT,                 -- base curve
  dia             TEXT,                 -- diameter
  cost_price      REAL NOT NULL DEFAULT 0,
  selling_price   REAL NOT NULL DEFAULT 0,
  stock_quantity  INTEGER NOT NULL DEFAULT 0,
  low_stock_threshold INTEGER NOT NULL DEFAULT 3,
  supplier_id     TEXT REFERENCES suppliers(id),
  is_active       INTEGER NOT NULL DEFAULT 1,
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ---------------------------------------------------------------------
-- CUSTOMERS (lightweight, optional capture at point of sale)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS customers (
  id          TEXT PRIMARY KEY,
  name        TEXT,
  phone       TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ---------------------------------------------------------------------
-- PRESCRIPTIONS (linked to a sale; Right/Left Eye SPH, CYL, AXIS, ADD)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS prescriptions (
  id           TEXT PRIMARY KEY,
  sale_id      TEXT REFERENCES sales(id),
  customer_id  TEXT REFERENCES customers(id),
  re_sph       TEXT, re_cyl TEXT, re_axis TEXT, re_add TEXT,
  le_sph       TEXT, le_cyl TEXT, le_axis TEXT, le_add TEXT,
  pd           TEXT,    -- pupillary distance
  doctor_name  TEXT,
  notes        TEXT,
  created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ---------------------------------------------------------------------
-- SALES (order header)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sales (
  id              TEXT PRIMARY KEY,
  order_number    TEXT UNIQUE NOT NULL,     -- human readable + barcode value, e.g. AFO-000123
  customer_id     TEXT REFERENCES customers(id),
  cashier_id      TEXT NOT NULL REFERENCES users(id),
  subtotal        REAL NOT NULL DEFAULT 0,
  discount        REAL NOT NULL DEFAULT 0,
  total_amount    REAL NOT NULL DEFAULT 0,
  amount_paid     REAL NOT NULL DEFAULT 0,
  balance_due     REAL NOT NULL DEFAULT 0,
  payment_method  TEXT NOT NULL DEFAULT 'Cash' CHECK(payment_method IN ('Cash','Card','Bank Transfer','Mixed')),
  status          TEXT NOT NULL DEFAULT 'Completed' CHECK(status IN ('Completed','Custom Order to Lab','Cancelled')),
  created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ---------------------------------------------------------------------
-- SALE ITEMS (line items; polymorphic reference to frame/lens/contact lens)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sale_items (
  id            TEXT PRIMARY KEY,
  sale_id       TEXT NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
  item_type     TEXT NOT NULL CHECK(item_type IN ('frame','lens','contact_lens')),
  item_id       TEXT NOT NULL,             -- FK to frames.id / lenses.id / contact_lenses.id
  item_label    TEXT NOT NULL,             -- denormalized snapshot for printing/history
  quantity      INTEGER NOT NULL DEFAULT 1,
  unit_price    REAL NOT NULL DEFAULT 0,
  line_total    REAL NOT NULL DEFAULT 0,
  cost_price_snapshot REAL NOT NULL DEFAULT 0,  -- used for owner profit reports
  is_custom_order INTEGER NOT NULL DEFAULT 0
);

-- ---------------------------------------------------------------------
-- STOCK MOVEMENTS (audit trail for every inventory change)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS stock_movements (
  id           TEXT PRIMARY KEY,
  item_type    TEXT NOT NULL CHECK(item_type IN ('frame','lens','contact_lens')),
  item_id      TEXT NOT NULL,
  change_qty   INTEGER NOT NULL,           -- negative for sale deduction, positive for restock
  reason       TEXT NOT NULL CHECK(reason IN ('sale','restock','adjustment','bulk_upload','initial')),
  reference_id TEXT,                       -- e.g. sale_id
  user_id      TEXT REFERENCES users(id),
  created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ---------------------------------------------------------------------
-- SHOP SETTINGS (single row config: name, address, receipt footer, etc.)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS shop_settings (
  id              INTEGER PRIMARY KEY CHECK (id = 1),
  shop_name       TEXT NOT NULL DEFAULT 'Al Farooq Optics',
  address         TEXT DEFAULT '',
  phone           TEXT DEFAULT '',
  email           TEXT DEFAULT '',
  receipt_footer  TEXT DEFAULT 'Thank you for shopping with us!',
  currency_symbol TEXT DEFAULT 'Rs.'
);

-- Indexes for fast counter lookups
CREATE INDEX IF NOT EXISTS idx_frames_barcode ON frames(barcode);
CREATE INDEX IF NOT EXISTS idx_lenses_barcode ON lenses(barcode);
CREATE INDEX IF NOT EXISTS idx_cl_barcode ON contact_lenses(barcode);
CREATE INDEX IF NOT EXISTS idx_sales_created ON sales(created_at);
CREATE INDEX IF NOT EXISTS idx_sale_items_sale ON sale_items(sale_id);
CREATE INDEX IF NOT EXISTS idx_stock_mv_item ON stock_movements(item_type, item_id);
