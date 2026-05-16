-- ─── Customers ────────────────────────────────────────────────────────────────
create table if not exists customers (
  id          uuid primary key default gen_random_uuid(),
  company     text not null,
  contact     text not null,
  email       text not null,
  phone       text not null default '',
  created_at  timestamptz not null default now()
);

-- ─── Quotes ───────────────────────────────────────────────────────────────────
create table if not exists quotes (
  id            uuid primary key default gen_random_uuid(),
  quote_number  text not null unique,
  customer_id   uuid references customers(id) on delete set null,
  customer_name text not null,
  salesperson   text not null default '',
  total         numeric(12,2) not null default 0,
  status        text not null default 'Draft'
                  check (status in ('Draft','Sent','Accepted','Rejected')),
  created_at    date not null default current_date
);

-- ─── Quote Items ──────────────────────────────────────────────────────────────
create table if not exists quote_items (
  id           uuid primary key default gen_random_uuid(),
  quote_id     uuid not null references quotes(id) on delete cascade,
  description  text not null,
  quantity     integer not null default 1,
  unit_price   numeric(12,2) not null default 0
);

-- ─── Indexes ──────────────────────────────────────────────────────────────────
create index if not exists quotes_customer_id_idx on quotes(customer_id);
create index if not exists quote_items_quote_id_idx on quote_items(quote_id);
create index if not exists quotes_status_idx on quotes(status);
create index if not exists quotes_created_at_idx on quotes(created_at desc);

-- ─── Row Level Security (allow all for now — tighten later with auth) ─────────
alter table customers   enable row level security;
alter table quotes      enable row level security;
alter table quote_items enable row level security;

create policy "allow all customers"   on customers   for all using (true) with check (true);
create policy "allow all quotes"      on quotes      for all using (true) with check (true);
create policy "allow all quote_items" on quote_items for all using (true) with check (true);

-- ─── Seed data ────────────────────────────────────────────────────────────────
insert into customers (id, company, contact, email, phone) values
  ('11111111-0000-0000-0000-000000000001', 'Apex Manufacturing',      'James Lim',    'james@apexmfg.com',          '+60 12-345 6789'),
  ('11111111-0000-0000-0000-000000000002', 'Bright Horizons Sdn Bhd', 'Sarah Tan',    'sarah@brighthorizons.my',    '+60 11-234 5678'),
  ('11111111-0000-0000-0000-000000000003', 'CoreTech Solutions',      'David Wong',   'david@coretech.io',          '+60 16-789 0123'),
  ('11111111-0000-0000-0000-000000000004', 'Delta Packaging',         'Michelle Ng',  'michelle@deltapkg.com',      '+60 17-456 7890'),
  ('11111111-0000-0000-0000-000000000005', 'Evergreen Exports',       'Kevin Chan',   'kevin@evergreenex.com',      '+60 19-321 6547'),
  ('11111111-0000-0000-0000-000000000006', 'Fusion Print House',      'Lily Ong',     'lily@fusionprint.com.my',    '+60 12-890 1234')
on conflict (id) do nothing;

insert into quotes (id, quote_number, customer_id, customer_name, salesperson, total, status, created_at) values
  ('22222222-0000-0000-0000-000000000001', 'QT-2026-001', '11111111-0000-0000-0000-000000000001', 'Apex Manufacturing',      'Alice Yap', 520,  'Accepted', '2026-05-02'),
  ('22222222-0000-0000-0000-000000000002', 'QT-2026-002', '11111111-0000-0000-0000-000000000002', 'Bright Horizons Sdn Bhd', 'Ben Koh',   450,  'Sent',     '2026-05-05'),
  ('22222222-0000-0000-0000-000000000003', 'QT-2026-003', '11111111-0000-0000-0000-000000000003', 'CoreTech Solutions',      'Alice Yap', 870,  'Draft',    '2026-05-08'),
  ('22222222-0000-0000-0000-000000000004', 'QT-2026-004', '11111111-0000-0000-0000-000000000004', 'Delta Packaging',         'Ben Koh',   420,  'Rejected', '2026-05-09'),
  ('22222222-0000-0000-0000-000000000005', 'QT-2026-005', '11111111-0000-0000-0000-000000000005', 'Evergreen Exports',       'Alice Yap', 870,  'Sent',     '2026-05-11'),
  ('22222222-0000-0000-0000-000000000006', 'QT-2026-006', '11111111-0000-0000-0000-000000000006', 'Fusion Print House',      'Ben Koh',   890,  'Draft',    '2026-05-14'),
  ('22222222-0000-0000-0000-000000000007', 'QT-2026-007', '11111111-0000-0000-0000-000000000001', 'Apex Manufacturing',      'Alice Yap', 560,  'Accepted', '2026-05-15')
on conflict (id) do nothing;

insert into quote_items (quote_id, description, quantity, unit_price) values
  ('22222222-0000-0000-0000-000000000001', 'Business Cards (500 pcs)',         2, 120),
  ('22222222-0000-0000-0000-000000000001', 'A4 Letterhead (1000 pcs)',         1, 280),
  ('22222222-0000-0000-0000-000000000002', 'Roll-Up Banner 85x200cm',          3, 150),
  ('22222222-0000-0000-0000-000000000003', 'Brochure A5 4-fold (2000 pcs)',    1, 680),
  ('22222222-0000-0000-0000-000000000003', 'Envelope C5 (500 pcs)',            2,  95),
  ('22222222-0000-0000-0000-000000000004', 'Custom Box Label (5000 pcs)',      1, 420),
  ('22222222-0000-0000-0000-000000000005', 'Flyer A5 Full Colour (3000 pcs)', 2, 310),
  ('22222222-0000-0000-0000-000000000005', 'Poster A2 (100 pcs)',              1, 250),
  ('22222222-0000-0000-0000-000000000006', 'Notebook A5 (200 pcs)',            1, 890),
  ('22222222-0000-0000-0000-000000000007', 'Packaging Insert Card (10000 pcs)',1, 560);
