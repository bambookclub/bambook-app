-- A spoiler remembers how far its writer had read; a book can be kept from everyone; readers can block each other.
alter table club_posts add column at integer not null default 0 check (at between 0 and 100);
alter table books add column hidden integer not null default 0 check (hidden in (0,1));
create table blocks (
  user_id text not null references users(id) on delete cascade,
  blocked_id text not null references users(id) on delete cascade,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  primary key (user_id, blocked_id),
  check (user_id <> blocked_id)
);
create index blocks_blocked on blocks(blocked_id);
