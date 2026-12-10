create extension if not exists "pgcrypto";
create table items (id uuid primary key default gen_random_uuid(), name text not null, category text default 'Umum', total int not null check (total >= 0), deleted_at timestamptz, created_at timestamptz default now());
create table qr_status (item_id uuid primary key references items(id) on delete cascade, printed boolean not null default false);
create table borrowers (phone text primary key, name text not null, kelas text not null, created_at timestamptz default now());
create table borrowings (id uuid primary key default gen_random_uuid(), item_id uuid not null references items(id), name text not null, kelas text not null, phone text not null, qty int not null check (qty > 0), purpose text not null, note text, signature text, status text not null default 'pending' check (status in ('pending','active','returned')), borrowed_at timestamptz default now(), due_at timestamptz, returned_at timestamptz);
create table returns (id uuid primary key default gen_random_uuid(), borrowing_id uuid references borrowings(id), damaged boolean default false, note text, returned_at timestamptz default now());
create table damage_reports (id uuid primary key default gen_random_uuid(), borrowing_id uuid references borrowings(id), item_id uuid references items(id), note text, created_at timestamptz default now());
create table bot_sessions (id text primary key default 'main', phone text, status text not null default 'disconnected', pairing_code text, pairing_request text, updated_at timestamptz default now());
create table bot_auth (key text primary key, value jsonb not null);
create table bot_messages (id uuid primary key default gen_random_uuid(), borrowing_id uuid, phone text, direction text not null check (direction in ('in','out')), kind text, body text not null, status text not null default 'sent', created_at timestamptz default now());
create index bot_messages_created on bot_messages (created_at desc);
create index borrowings_status on borrowings (status);
create table settings (key text primary key, value jsonb);
create table activity_log (id uuid primary key default gen_random_uuid(), action text not null, detail text, created_at timestamptz default now());

-- RLS: semua tabel terkunci. Server memakai service role (melewati RLS).
alter table items enable row level security;
alter table qr_status enable row level security;
alter table borrowers enable row level security;
alter table borrowings enable row level security;
alter table returns enable row level security;
alter table damage_reports enable row level security;
alter table bot_sessions enable row level security;
alter table bot_messages enable row level security;
alter table bot_auth enable row level security;
alter table settings enable row level security;
alter table activity_log enable row level security;
-- Publik hanya boleh membaca kolom aman dari items.
create policy "public read items" on items for select using (deleted_at is null);
