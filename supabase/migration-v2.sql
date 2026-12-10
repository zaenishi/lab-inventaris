-- Jalankan sekali bila database dibuat dari schema.sql versi sebelumnya.
alter table bot_sessions add column if not exists status text not null default 'disconnected';
alter table bot_sessions add column if not exists pairing_code text;
alter table bot_sessions add column if not exists pairing_request text;
alter table bot_sessions drop column if exists creds;
alter table bot_messages add column if not exists phone text;
alter table bot_messages add column if not exists kind text;
alter table bot_messages add column if not exists status text not null default 'sent';
create table if not exists bot_auth (key text primary key, value jsonb not null);
alter table bot_auth enable row level security;
create index if not exists bot_messages_created on bot_messages (created_at desc);
create index if not exists borrowings_status on borrowings (status);
