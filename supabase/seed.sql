insert into items (name, category, total) values
('Laptop Lab', 'Perangkat', 10), ('Proyektor', 'Perangkat', 2), ('Kabel LAN 5m', 'Kabel', 12),
('Mouse USB', 'Aksesori', 15), ('Router TP-Link', 'Jaringan', 3), ('Crimping Tool', 'Alat', 4);
insert into qr_status (item_id) select id from items;
