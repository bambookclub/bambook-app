// The year's numbers: pages read, which years can be opened, and page counts from catalogues.
import assert from "node:assert/strict";
import { build } from "esbuild";

const load = async (entry) => {
  const { outputFiles } = await build({ entryPoints: [entry], bundle: true, format: "esm", write: false, platform: "node" });
  return import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString("base64")}`);
};
const { recap, shownYear, pagesOf } = await load("lib/recap.ts");
const book = (finished_on, pages) => ({ id: finished_on + pages, title: "t", author: null, rating: 0, finished_on, pages });
const read = [book("2027-01-02", 300), book("2027-02-02", null), book("2026-05-05", 100)];
assert.equal(recap(read, 2027).pages, 300);
assert.equal(recap(read, 2027).total, 2);
// Whatever stands in the column, the sum stays a sum.
assert.equal(recap([book("2027-01-02", "250"), book("2027-01-03", -5), book("2027-01-04", "x"), book("2027-01-05", 1e9)], 2027).pages, 250);
// Without a count of its own, a book counted by pages lends its total.
const marks = [{ book_id: "a", day: "2027-01-01", pos: 10, total: 320, unit: "page" }, { book_id: "b", day: "2027-01-01", pos: 10, total: 100, unit: "percent" }];
assert.equal(pagesOf({ id: "a", pages: null }, marks), 320);
assert.equal(pagesOf({ id: "a", pages: 400 }, marks), 400);
assert.equal(pagesOf({ id: "b" }, marks), null);
// The current year by itself; a past one only when asked for and real.
const now = new Date("2027-01-01T12:00:00Z");
assert.equal(shownYear(undefined, now), 2027);
assert.equal(shownYear("2026", now), 2026);
for (const bad of ["2028", "abc", "", "1", ["2026"]]) assert.equal(shownYear(bad, now), 2027);

process.env.GOOGLE_BOOKS_API_KEY = "k";
const { findPages } = await load("lib/books.ts");
const answer = (google, open) => { globalThis.fetch = async (url) => new Response(JSON.stringify(String(url).includes("google") ? google : open)); };
const g = (title, pageCount) => ({ items: [{ volumeInfo: { title, authors: ["Frank Herbert"], pageCount } }] });
answer(g("Dune", 412), { docs: [] });
assert.equal(await findPages("Dune", "Frank Herbert", null), 412);
answer(g("Another Book", 412), { docs: [] });
assert.equal(await findPages("Dune", "Frank Herbert", null), null);
answer(g("Dune", 0), { docs: [{ title: "Dune", author_name: ["Frank Herbert"], number_of_pages_median: 600 }] });
assert.equal(await findPages("Dune", "Frank Herbert", null), 600);
for (const broken of [null, {}, [], { items: [null], docs: [null] }, { items: [{}], docs: [{}] }]) {
  answer(broken, broken);
  assert.equal(await findPages("Dune", null, null), null);
}
globalThis.fetch = async () => { throw new Error("down"); };
await assert.rejects(findPages("Dune", null, null));
console.log("Year numbers: all good");
