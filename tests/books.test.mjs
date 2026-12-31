// A search by the full name on the cover finds the book, though the catalogue keeps its subtitle apart.
import assert from "node:assert/strict";
import { build } from "esbuild";

const { outputFiles } = await build({ entryPoints: ["lib/books.ts"], bundle: true, format: "esm", write: false, platform: "node" });
const { closest, fullTitle, pickCover, withTyped } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString("base64")}`);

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

console.log("books: ok");
