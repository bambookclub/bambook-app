// A search by the full name on the cover finds the book, though the catalogue keeps its subtitle apart.
import assert from "node:assert/strict";
import { build } from "esbuild";

const { outputFiles } = await build({ entryPoints: ["lib/books.ts"], bundle: true, format: "esm", write: false, platform: "node" });
const { closest, describe, fullTitle, ownCover, pickCover, withTyped } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString("base64")}`);

const found = (q, title, subtitle, author = "") => ({ title: fullTitle(q, title, subtitle), also: subtitle, author, cover: "" });
const q = "Женщина. Учебник для мужчин";
const list = closest(q, [found(q, "Учебник для дур", "", "Андрей Яхонтов"), found(q, "Женщина", "руководство для мужчин"), found(q, "Мужчина и женщина")], "ru");
assert.equal(list[0].title, "Женщина: руководство для мужчин");
// The subtitle stays out of the name when the reader did not type it.
assert.equal(fullTitle("женщина", "Женщина", "руководство для мужчин"), "Женщина");
assert.equal(fullTitle("dune", "Dune", "A Novel"), "Dune");
// A query made of small words only still works.
assert.equal(closest("Он и она", [found("Он и она", "Он и она")]).length, 1);
// A book another reader typed in is found by the name on the cover, ahead of loose matches.
const typed = [{ title: "Женщина. Учебник для мужчин", author: "Олег Новоселов" }, { title: "Пиши на a@b.pl", author: "Женщина" }];
const both = withTyped(q, [found(q, "Мужчина и женщина")], typed, "ru");
assert.deepEqual(both.map((x) => x.title), ["Женщина. Учебник для мужчин"]);
assert.equal(withTyped("Дюна", [], typed).length, 0);
// The same words are asked of the catalogues once a day, and the key is not what the answer is filed under.
const kept = new Map();
let asked = 0;
globalThis.caches = { default: { match: async (k) => kept.get(k)?.clone(), put: async (k, v) => void kept.set(k, v) } };
globalThis.fetch = async (url) => (asked++, new Response(JSON.stringify(String(url).includes("google") ? { items: [] } : { docs: [{ key: "/works/OL1W", title: "Dune" }] })));
process.env.GOOGLE_BOOKS_API_KEY = "secret-key";
const { searchBooks } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString("base64")}`);
assert.equal((await searchBooks("dune")).results[0].title, "Dune");
assert.equal((await searchBooks("dune")).results[0].title, "Dune");
assert.equal(asked, 2);
assert.ok(![...kept.keys()].some((k) => k.includes("secret-key")));
// A catalogue record without a name is left out; it must not take the whole page down.
kept.clear();
globalThis.fetch = async (url) => new Response(JSON.stringify(String(url).includes("google")
  ? { items: [{ volumeInfo: {} }, { volumeInfo: { subtitle: "на" } }, {}, { volumeInfo: { title: "Обмін на краще" } }] }
  : { docs: [{ key: "/works/OL2W" }] }));
assert.deepEqual((await searchBooks("Обмін на")).results.map((x) => x.title), ["Обмін на краще"]);
// Whatever a catalogue sends, the search answers and does not throw.
const bad = [null, {}, [], "", 0, { items: null, docs: null }, { items: [null], docs: [null] },
  { items: [{ volumeInfo: null }], docs: [{}] },
  { items: [{ volumeInfo: { title: 5, authors: "x", subtitle: {} } }], docs: [{ title: {}, author_name: "x" }] },
  { items: [{ volumeInfo: { title: "Dune", industryIdentifiers: "x", imageLinks: 1 } }], docs: [{ title: "Dune", editions: { docs: [null] } }] }];
for (const answer of [...bad.map((b) => JSON.stringify(b)), "<html>error</html>", null]) {
  kept.clear();
  globalThis.fetch = async () => { if (answer === null) throw new Error("offline"); return new Response(answer); };
  for (const q of ["Dune", "9788324067893"]) assert.ok(Array.isArray((await searchBooks(q)).results), String(answer));
}
// A broken answer is not kept: the next search asks the catalogue again.
kept.clear();
globalThis.fetch = async () => new Response("<html>error</html>");
await searchBooks("Dune");
assert.equal(kept.size, 0);
// A study guide or a comic carries the book's name, but its cover is not the book's.
const pic = (title, also, n) => ({ title, also, author: "", cover: `https://books.google.com/books/content?id=${n}` });
assert.equal(pickCover("Zabić drozda", [pic("Zabić drozda", "Analiza książki", 1), pic("Zabić drozda", undefined, 2)]), "https://books.google.com/books/content?id=2");
assert.equal(pickCover("Zabić drozda", [pic("Zabić drozda (Analiza książki)", undefined, 1)]), null);
assert.equal(pickCover("Чужестранка", [pic("Чужестранка. Изгнанник", "графический роман", 1)]), null);
// The plain title wins over a longer one that only begins the same way.
assert.equal(pickCover("Дюна", [pic("Дюна. Мессия", undefined, 1), pic("Дюна", undefined, 2)]), "https://books.google.com/books/content?id=2");
// A book that is itself about analysis keeps its cover.
assert.equal(pickCover("Analiza matematyczna", [pic("Analiza matematyczna", undefined, 3)]), "https://books.google.com/books/content?id=3");

// A top list shows the book in the reader's language or the plain cover, never another language's picture.
const g = (title, author, language, n) => ({ volumeInfo: { title, authors: [author], language, imageLinks: { smallThumbnail: `https://books.google.com/books/content?id=${n}` } } });
const catalogues = (google, open = []) => { delete globalThis.caches; globalThis.fetch = async (url) => new Response(JSON.stringify(String(url).includes("google") ? { items: google } : { docs: open })); };
const potter = [{ title: "Гарри Поттер и философский камень", author: "Дж. К. Роулинг" }, { title: "Harry Potter and the Philosopher's Stone", author: "J. K. Rowling" }];
const work = { key: "/works/OL1W", title: potter[1].title, author_name: ["J. K. Rowling"], cover_i: 1 };
catalogues([g(potter[1].title, "J. K. Rowling", "en", 1)], [{ ...work, editions: { docs: [{ title: potter[1].title, language: ["eng"], cover_i: 2 }] } }]);
assert.equal(await ownCover(...potter, "ru"), null);
// The catalogue's picture of the whole work may be in any language, so it does not stand in.
catalogues([], [{ ...work, editions: { docs: [{ title: potter[1].title, language: ["rus"] }] } }]);
assert.equal(await ownCover(...potter, "ru"), null);
catalogues([], [{ ...work, editions: { docs: [{ title: "Гарри Поттер и философский камень", language: ["rus"], cover_i: 7 }] } }]);
assert.equal(await ownCover(...potter, "ru"), "https://covers.openlibrary.org/b/id/7-M.jpg");
catalogues([g(potter[0].title, "Дж. К. Роулинг", "ru", 9)]);
assert.equal(await ownCover(...potter, "ru"), "https://books.google.com/books/content?id=9");
// Another writer's book of the same name is not it.
catalogues([g("Obcy", "Jan Kowalski", "pl", 3)]);
assert.equal(await ownCover({ title: "Obcy", author: "Albert Camus" }, { title: "The Stranger", author: "Albert Camus" }, "pl"), null);
// The same title in two languages: the reader's own comes first.
assert.equal(pickCover("Dune", [{ ...pic("Dune", undefined, 1), lang: "en" }, { ...pic("Dune", undefined, 2), lang: "fr" }], "fr"), "https://books.google.com/books/content?id=2");

// Catalogues spell a writer's name their own way: a long title in the right language is enough.
catalogues([g("Гаррі Поттер і філософський камінь", "Джоан Роулінг", "uk", 4)]);
assert.equal(await ownCover({ title: "Гаррі Поттер і філософський камінь", author: "Дж. К. Ролінґ" }, potter[1], "uk"), "https://books.google.com/books/content?id=4");
// Ukrainian editions are often filed as Russian: a title no other language has says which it is.
catalogues([g("Гордість і упередження", "Джейн Остін", "ru", 4)]);
assert.equal(await ownCover({ title: "Гордість і упередження", author: "Джейн Остін" }, { title: "Pride and Prejudice", author: "Jane Austen" }, "uk", ["Pride and Prejudice", "Гордость и предубеждение"]), "https://books.google.com/books/content?id=4");
// «Дюна» is the same in two languages, so only the catalogue's word counts.
catalogues([g("Дюна", "Фрэнк Герберт", "ru", 6)]);
assert.equal(await ownCover({ title: "Дюна", author: "Френк Герберт" }, { title: "Dune", author: "Frank Herbert" }, "uk", ["Dune", "Дюна"]), null);
// An English text published for learners is not the Russian book.
catalogues([{ volumeInfo: { ...g("Джейн Эйр", "Шарлотта Бронте", "ru", 5).volumeInfo, subtitle: "Книга для чтения на английском языке" } }]);
assert.equal(await ownCover({ title: "Джейн Эйр", author: "Шарлотта Бронте" }, { title: "Jane Eyre", author: "Charlotte Brontë" }, "ru"), null);

// Open Library also knows editions by the reader's own title; asking only by the original one misses them.
globalThis.fetch = async (url) => { delete globalThis.caches; const q = decodeURIComponent(String(url)); return new Response(JSON.stringify(q.includes("google") ? { items: [] } : { docs: q.includes("q=Гордість") ? [{ key: "/works/OL2W", title: "Pride and Prejudice", author_name: ["Jane Austen"], editions: { docs: [{ title: "Гордість і упередження", language: ["ukr"], cover_i: 8 }] } }] : [] })); };
delete globalThis.caches;
assert.equal(await ownCover({ title: "Гордість і упередження", author: "Джейн Остін" }, { title: "Pride and Prejudice", author: "Jane Austen" }, "uk", ["Pride and Prejudice"]), "https://covers.openlibrary.org/b/id/8-M.jpg");

// A known edition number finds the exact book even when the catalogue files it under another language,
// and a wrong number must not bring another book's picture.
const byNumber = (title) => { globalThis.fetch = async (url) => { delete globalThis.caches; const u = decodeURIComponent(String(url)); return new Response(JSON.stringify(u.includes("google") ? { items: u.includes("q=isbn:9786177409525") ? [g(title, "", "en", 11)] : [] } : { docs: [] })); }; delete globalThis.caches; };
const bird = [{ title: "Убити пересмішника", author: "Гарпер Лі", isbn: "9786177409525" }, { title: "To Kill a Mockingbird", author: "Harper Lee" }, "uk"];
byNumber("Убити пересмішника");
assert.equal(await ownCover(...bird), "https://books.google.com/books/content?id=11");
byNumber("Зовсім інша книжка");
assert.equal(await ownCover(...bird), null);

// A catalogue that is busy for a moment (503) is asked once more at once.
let busy = 0;
const flaky = (failures, status = 503) => { busy = 0; delete globalThis.caches; globalThis.fetch = async () => (++busy <= failures ? new Response("", { status }) : new Response(JSON.stringify({ items: [g(potter[0].title, "Дж. К. Роулинг", "ru", 9)] }))); };
flaky(1);
assert.equal(await ownCover(...potter, "ru"), "https://books.google.com/books/content?id=9");
assert.equal(busy, 2);
// Only once: a catalogue that stays down is not hammered, and a refusal (429) is not repeated.
for (const [status, calls] of [[503, 2], [429, 1]]) {
  flaky(99, status);
  await assert.rejects(describe({ title: "Dune" }), new RegExp(String(status)));
  assert.equal(busy, calls);
}

console.log("books: ok");
