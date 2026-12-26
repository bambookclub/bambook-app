-- Who opened whose invitation link while signed in: both see the other as a possible friend until
-- one of them sends a request or hides the card.
create table link_visits (
  owner_id text not null references users(id) on delete cascade,
  visitor_id text not null references users(id) on delete cascade,
  owner_hidden integer not null default 0 check (owner_hidden in (0,1)),
  visitor_hidden integer not null default 0 check (visitor_hidden in (0,1)),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  primary key (owner_id, visitor_id),
  check (owner_id <> visitor_id)
);
create index link_visits_visitor on link_visits(visitor_id);
