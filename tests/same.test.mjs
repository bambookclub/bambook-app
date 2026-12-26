// One book once, however the catalogues spell it.
import assert from "node:assert/strict";
import { sameBook, unique } from "../lib/same.ts";

const b = (title, author = "", cover = "") => ({ title, author, cover });
const list = unique([
  b("Кайдашева сімʼя", "Іван Семенович Нечуй-Левицький"),
  b("Кайдашева сім'я", "Іван Нечуй-Левицький", "c"),
  b("Кайдашева сім’я : повість", "Іван Нечуй-Левицький"),
  b("Кайдашева сім’я", "Панас НечуйЛевицький"),
]);
assert.deepEqual(list.map((x) => x.cover), ["c"]);
assert.ok(sameBook(b("Ostatnie życzenie", "Andrzej Sapkowski"), b("Ostatnie zyczenie", "Sapkowski")));
// Different books stay apart.
assert.ok(!sameBook(b("Мой край"), b("Мои краи")));
assert.ok(!sameBook(b("Дюна : книга друга", "Герберт"), b("Дюна", "Герберт")));
assert.ok(!sameBook(b("Казки", "Франко"), b("Казки", "Андерсен")));
console.log("same book: ok");
