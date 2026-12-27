import assert from "node:assert/strict";
import { clean, cleanRow } from "../lib/clean.ts";

for (const [said, seen] of [["What the fuck", "What the f***"], ["Это хуйня", "Это х***"], ["бля, долго", "б***, долго"], ["O kurwa!", "O k***!"], ["So ein Scheiß", "So ein S***"], ["Quelle merde", "Quelle m***"], ["Ти заїбав", "Ти з***"]])
  assert.equal(clean(said), seen);
for (const fine of ["Мебель и хлеба", "Не хуже других", "Бляха на ремне", "Эбеновое дерево", "Корабли поэта", "Shiitake and shitake", "A fickle reader in Scunthorpe", "Dispute about computers", "Застраховать", "Употреблять команду"])
  assert.equal(clean(fine), fine);
assert.deepEqual(cleanRow("notes", { body: "fuck" }), { body: "fuck" });
assert.deepEqual(cleanRow("club_posts", { body: "shit", club_id: "x" }), { body: "s***", club_id: "x" });
console.log("clean: all good");
