# Deleting a person must leave no row of theirs in any table of the D1 schema.
import pathlib, sqlite3
db = sqlite3.connect(":memory:")
for f in ("0001_init.sql", "0004_reading_log.sql", "0005_reading_start.sql"):
    db.executescript(pathlib.Path(__file__).parent.parent.joinpath("d1/migrations", f).read_text())
db.execute("pragma foreign_keys = on")
q = db.execute
for u in ("a", "b"):
    q("insert into users (id, email) values (?, ?)", (u, u + "@x"))
    q("insert into sessions values (?, ?, '2099')", ("t" + u, u))
    q("insert into profiles (id, display_name) values (?, ?)", (u, u))
    q("insert into books (id, user_id, title, rating, status) values (?, ?, 'T', 4.5, 'finished')", ("bk" + u, u))
    q("insert into notes (user_id, book_id, body) values (?, ?, 'n')", (u, "bk" + u))
    q("insert into book_photos (book_id, user_id, data) values (?, ?, 'data:image/jpeg;base64,AA')", ("bk" + u, u))
    q("insert into sharing (user_id) values (?)", (u,))
    q("insert into reading_log (book_id, user_id, day, pos, total) values (?, ?, '2026-12-01', 1, 2)", ("bk" + u, u))
    q("insert into reviews (book_id, user_id, title, body) values (?, ?, 'T', 'r')", ("bk" + u, u))
    q("insert into offers (book_id, user_id, kind, title, name, lang, country) values (?, ?, 'give', 'T', 'n', 'ru', 'PL')", ("bk" + u, u))
    q("insert into offer_contacts values (?, ?, 'c')", ("bk" + u, u))
    q("insert into offer_photos values (?, ?, 'data:image/jpeg;base64,AA')", ("bk" + u, u))
    q("insert into clubs (id, owner_id, name) values (?, ?, 'c')", ("cl" + u, u))
    q("insert into feedback (user_id, body, locale) values (?, 'f', 'ru')", (u,))
    q("insert into push_subscriptions values (?, ?, 'p', 'a', 'ru', '2026')", ("https://x/" + u, u))
q("insert into friendships (requester_id, addressee_id) values ('a', 'b')")
q("insert into recommendations (from_id, to_id, title) values ('b', 'a', 'T')")
q("insert into club_members (club_id, user_id) values ('clb', 'a')")
q("insert into club_posts (club_id, user_id, body) values ('clb', 'a', 'p')")
q("insert into offer_requests (book_id, from_id, name) values ('bkb', 'a', 'a')")
q("insert into offer_messages (book_id, from_id, author_id, body) values ('bkb', 'a', 'a', 'm')")
q("insert into offer_messages (book_id, from_id, author_id, body) values ('bkb', 'a', 'b', 'm')")

q("delete from users where id = 'a'")
left = []
for (table,) in q("select name from sqlite_master where type = 'table' and name not like 'sqlite%'").fetchall():
    for col in [c[1] for c in q(f"pragma table_info({table})")]:
        if col in ("id", "user_id", "requester_id", "addressee_id", "from_id", "to_id", "owner_id", "author_id", "book_id", "club_id"):
            n = q(f"select count(*) from {table} where {col} in ('a', 'bka', 'cla')").fetchone()[0]
            if n: left.append((table, col, n))
assert not left, left
assert q("select count(*) from books where user_id = 'b'").fetchone()[0] == 1
assert not q("pragma foreign_key_check").fetchall()
print("D1 GDPR cascade checks passed")
