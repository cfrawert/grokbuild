create table if not exists media_items (
  id text primary key,
  owner text not null,
  type text not null,
  external_id text not null,
  source text not null,
  title text not null,
  subtitle text not null default '',
  year integer,
  image_url text not null default '',
  raw_json text not null default '{}',
  created_at timestamptz not null default now(),
  unique (owner, source, external_id)
);

create index if not exists media_items_owner_idx on media_items (owner);

create table if not exists entries (
  id text primary key,
  owner text not null,
  media_id text not null references media_items (id) on delete cascade,
  status text not null,
  rating double precision,
  review text not null default '',
  logged_at date not null,
  created_at timestamptz not null default now()
);

create index if not exists entries_owner_logged_idx on entries (owner, logged_at desc, created_at desc);

create table if not exists tags (
  id text primary key,
  owner text not null,
  name text not null,
  unique (owner, name)
);

create table if not exists entry_tags (
  entry_id text not null references entries (id) on delete cascade,
  tag_id text not null references tags (id) on delete cascade,
  primary key (entry_id, tag_id)
);

create table if not exists shelf_meta (
  owner text primary key,
  seeded boolean not null default false
);
