-- Who met a broken page, so they can be told once it is put right. One row a reader; gone with the account.
create table page_errors (
  user_id text primary key references users(id) on delete cascade,
  page text not null,
  at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  fixed_at text
);
