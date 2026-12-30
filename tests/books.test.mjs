// A search by the full name on the cover finds the book, though the catalogue keeps its subtitle apart.
import assert from "node:assert/strict";
import { build } from "esbuild";

const { outputFiles } = await build({ entryPoints: ["lib/books.ts"], bundle: true, format: "esm", write: false, platform: "node" });
const { closest, fullTitle } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString("base64")}`);

const found = (q, title, subtitle, author = "") => ({ title: fullTitle(q, title, subtitle), also: subtitle, author, cover: "" });
const q = "Женщина. Учебник для мужчин";
const list = closest(q, [found(q, "Учебник для дур", "", "Андрей Яхонтов"), found(q, "Женщина", "руководство для мужчин"), found(q, "Мужчина и женщина")], "ru");
assert.equal(list[0].title, "Женщина: руководство для мужчин");
// The subtitle stays out of the name when the reader did not type it.
assert.equal(fullTitle("женщина", "Женщина", "руководство для мужчин"), "Женщина");
assert.equal(fullTitle("dune", "Dune", "A Novel"), "Dune");
// A query made of small words only still works.
assert.equal(closest("Он и она", [found("Он и она", "Он и она")]).length, 1);
console.log("books: ok");
