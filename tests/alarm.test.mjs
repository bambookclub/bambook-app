// A caught failure is logged AND reaches the owner: every console.error on the server has alarm next to it,
// or is listed here with the reason why not.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

const quiet = {
  "book search": "one catalogue of several; when all fail the add page raises the alarm",
  "top cover": "an optional picture; the drawn cover stays",
  "alarm": "the alarm itself",
  "hurt": "noted beside an alarm already raised",
  "oops user": "the same request has raised the alarm already",
  "sign-in": "app/auth/callback raises the alarm for it",
};
const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(`${dir}/${e.name}`) : /\.tsx?$/.test(e.name) ? [`${dir}/${e.name}`] : []));
const silent = [];
for (const file of [...files("app"), ...files("lib")]) {
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, i) => {
    const label = line.match(/console\.error\(\s*["`]([^"`$]+?)\s*["`$]/)?.[1];
    if (!line.includes("console.error(") || (label && quiet[label])) return;
    if (!/after\(alarm\)|await alarm\(\)/.test(lines.slice(i, i + 4).join("\n"))) silent.push(`${file}:${i + 1} ${line.trim()}`);
  });
}
assert.deepEqual(silent, [], "logged, but the owner never hears");

const callback = readFileSync("app/auth/callback/route.ts", "utf8");
assert.match(callback, /sign-in was not started here[\s\S]{0,80}after\(alarm\)/, "a failed sign-in reaches the owner");
assert.match(readFileSync("app/[locale]/books/add/page.tsx", "utf8"), /\.failed\) after\(alarm\)/, "a search with every catalogue down reaches the owner");
console.log("Alarms: all good");
