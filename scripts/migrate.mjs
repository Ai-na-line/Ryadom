// Создаёт таблицы и начальные данные. Можно запускать много раз.
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL не задан");
  process.exit(1);
}
const ssl = /sslmode=require/.test(url) ? { rejectUnauthorized: false } : undefined;
const client = new pg.Client({ connectionString: url, ssl });

const schema = `
create table if not exists products (
  id serial primary key,
  name text not null,
  volume text not null,
  scents text not null default '',
  lavon_price integer not null,
  owner_share integer not null default 100,
  agent_share integer not null default 0,
  driver_share integer not null default 0,
  active boolean not null default true,
  sort integer not null default 0
);
create table if not exists agents (
  id serial primary key,
  name text not null,
  phone text not null default '',
  district text not null default '',
  code text not null unique,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists drivers (
  id serial primary key,
  name text not null,
  phone text not null default '',
  route text not null default '',
  code text not null unique,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists shops (
  id serial primary key,
  name text not null,
  address text not null,
  district text not null default '',
  owner_name text not null default '',
  phone text not null,
  agent_id integer references agents(id),
  created_at timestamptz not null default now()
);
create unique index if not exists shops_phone_idx on shops(phone);
create table if not exists orders (
  id serial primary key,
  shop_id integer not null references shops(id),
  agent_id integer references agents(id),
  driver_id integer references drivers(id),
  status text not null default 'new',
  comment text not null default '',
  total integer not null default 0,
  created_at timestamptz not null default now(),
  delivered_at timestamptz,
  paid_at timestamptz
);
create table if not exists order_items (
  id serial primary key,
  order_id integer not null references orders(id) on delete cascade,
  product_id integer not null references products(id),
  scent text not null default '',
  qty integer not null check (qty > 0),
  price integer not null,
  lavon_price integer not null,
  owner_share integer not null,
  agent_share integer not null,
  driver_share integer not null
);
alter table agents add column if not exists ref text;
update agents set ref = substr(md5(random()::text || id::text), 1, 8) where ref is null;
create unique index if not exists agents_ref_idx on agents(ref);
alter table products add column if not exists image text not null default '';
update products set image = '/products/dish-premium.jpg' where image = '' and name ilike '%посуд%' and name ilike '%премиум%';
update products set image = '/products/laundry-5l.jpg' where image = '' and name ilike '%стирк%' and volume = '5 л';
create table if not exists settings (
  key text primary key,
  value text not null
);
`;

const seedProducts = [
  {
    name: "Средство для мытья посуды, премиум (чёрная и золотая бутылка)",
    volume: "1 л",
    scents: "гранат, лимон, яблоко-груша",
    lavon_price: 550, owner_share: 100, agent_share: 60, driver_share: 40, sort: 1,
    image: "/products/dish-premium.jpg",
  },
  {
    name: "Жидкое средство для стирки (100 стирок)",
    volume: "5 л",
    scents: "",
    lavon_price: 1400, owner_share: 100, agent_share: 300, driver_share: 200, sort: 2,
    image: "/products/laundry-5l.jpg",
  },
];

await client.connect();
await client.query(schema);
const { rows } = await client.query("select count(*)::int as n from products");
if (rows[0].n === 0) {
  for (const p of seedProducts) {
    await client.query(
      `insert into products (name, volume, scents, lavon_price, owner_share, agent_share, driver_share, sort, image)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [p.name, p.volume, p.scents, p.lavon_price, p.owner_share, p.agent_share, p.driver_share, p.sort, p.image],
    );
  }
  console.log("Добавлены товары Лавона");
}
await client.query(
  "insert into settings (key, value) values ('free_delivery_from', '15000') on conflict (key) do nothing",
);
await client.end();
console.log("Миграция выполнена");
