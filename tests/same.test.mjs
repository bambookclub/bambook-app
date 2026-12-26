// One book once, however the catalogues spell it.
import assert from "node:assert/strict";
import { oneBarcode, sameBook, unique } from "../lib/same.ts";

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
// One author in two alphabets.
assert.ok(sameBook(b("Тіні забутих предків", "Михайло Коцюбинський"), b("Тіні забутих предків", "Mykhailo Kotsiubynsky")));
assert.ok(sameBook(b("Идиот", "Фёдор Достоевский"), b("Идиот", "Fyodor Dostoevsky")));
assert.ok(sameBook(b("Гаррі Поттер", "Джоан Роулінг"), b("Гаррі Поттер", "J. K. Rowling")));
// Translations of one book stay apart, even under the same title.
assert.equal(unique([{ ...b("Дюна", "Frank Herbert"), lang: "uk" }, { ...b("Дюна", "Frank Herbert"), lang: "ru" }]).length, 2);
assert.equal(unique([{ ...b("Дюна", "Frank Herbert"), lang: "uk" }, b("Дюна", "Frank Herbert", "c")])[0].lang, "uk");
const a = "Andrzej Sapkowski";
assert.deepEqual(oneBarcode([b("Ostatnie życzenie", a, "c"), b("Wiedzmin Ostatnie zyczenie", a, "d"), b("Ostannê bažannâ", a)]).map((x) => x.title), ["Ostatnie życzenie"]);
console.log("same book: ok");
