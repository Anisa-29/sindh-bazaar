-- Sindh Bazaar database. Run once in Neon/Supabase SQL editor.
create table if not exists users(id serial primary key,name text not null,email text unique not null,password text not null,role text not null default 'customer',created_at timestamptz default now());
create table if not exists products(id serial primary key,name text not null,description text,price numeric(10,2) not null check(price>=0),stock int not null default 0 check(stock>=0),emoji text default '🛒');
create table if not exists cart_items(user_id int references users(id) on delete cascade,product_id int references products(id) on delete cascade,qty int not null check(qty>0),primary key(user_id,product_id));
create table if not exists orders(id serial primary key,user_id int references users(id),total numeric(10,2) not null,address text not null,status text default 'placed',created_at timestamptz default now());
create table if not exists order_items(id serial primary key,order_id int references orders(id) on delete cascade,product_id int references products(id),name text,price numeric(10,2),qty int);
insert into products(name,description,price,stock,emoji) values
('Aseel Dates 1kg','Sun-dried dates from Khairpur',1200,40,'🌴'),
('Sindhri Mango Box','5kg of Sindhri mangoes',2500,25,'🥭'),
('Ajrak Cotton Shawl','Hand block-printed ajrak',3800,15,'🧣'),
('Hala Pottery Vase','Blue glazed Hala pottery',1800,12,'🏺'),
('Sindhi Biryani Masala','Stone-ground spice mix 250g',450,80,'🌶️'),
('Rilli Cushion Cover','Patchwork rilli, 16 inch',1500,20,'🛋️'),
('Khairpur Pistachios 500g','Roasted and salted',2200,30,'🥜'),
('Sindhi Topi','Embroidered traditional cap',900,35,'🧢');
-- Make yourself admin after registering: update users set role='admin' where email='you@mail.com';
