import assert from "node:assert/strict";
import { test } from "node:test";
import { cardAuthor } from "../lib/latin.ts";

const answer = (body) => ({ ok: true, json: async () => body });
const wikidata = async (url) => answer(url.includes("action=query")
  ? { query: { search: [{ title: "Q1" }] } }
  : { entities: { Q1: { labels: { en: { value: "Max Kidruk" }, uk: { value: "Макс Кідрук" } } } } });
const down = async () => { throw new Error("offline"); };

test("a Latin-script card never shows a Cyrillic author", async () => {
  assert.equal(await cardAuthor("Стивен Кинг", "en", down), "Stephen King");
  assert.equal(await cardAuthor("Кінг Стівен", "pl", down), "Stephen King");
  assert.equal(await cardAuthor("Макс Кідрук", "de", wikidata), "Max Kidruk");
  assert.equal(await cardAuthor("Неизвестный Автор", "de", wikidata), "");
  assert.equal(await cardAuthor("Макс Кідрук", "de", down), "");
  assert.equal(await cardAuthor("Stephen King", "fr", down), "Stephen King");
  assert.equal(await cardAuthor("Стивен Кинг", "ru", down), "Стивен Кинг");
});
