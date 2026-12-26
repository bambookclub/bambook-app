-- Wishlist: books a reader would like to get as a gift. Friends see it and mark what they will give;
-- the owner never sees those marks (decided in lib/d1/data.ts).
create table wishes (
  id text primary key default (lower(hex(randomblob(4))||'-'||hex(randomblob(2))||'-4'||substr(hex(randomblob(2)),2)||'-a'||substr(hex(randomblob(2)),2)||'-'||hex(randomblob(6)))),
  user_id text not null references users(id) on delete cascade,
  title text not null check (length(title) between 1 and 300),
  author text check (length(author) <= 200),
  note text check (length(note) <= 200),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index wishes_user on wishes(user_id);
-- One giver per wish.
create table gifts (
  wish_id text primary key references wishes(id) on delete cascade,
  giver_id text not null references users(id) on delete cascade,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index gifts_giver on gifts(giver_id);
-- Someone who is no longer a friend does not keep a book reserved.
create trigger gifts_unfriend after delete on friendships begin
  delete from gifts where
    (giver_id = old.requester_id and wish_id in (select id from wishes where user_id = old.addressee_id)) or
    (giver_id = old.addressee_id and wish_id in (select id from wishes where user_id = old.requester_id));
end;
