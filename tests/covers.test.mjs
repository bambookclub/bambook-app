// Every cover the app says it keeps itself is really there.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { build } from "esbuild";

const { outputFiles } = await build({ entryPoints: ["lib/best.ts"], bundle: true, format: "esm", write: false, platform: "node" });
const { bookOrder, coverFor, lists } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString("base64")}`);
let own = 0;
for (const locale of bookOrder)
  for (const key of new Set(lists.flat())) {
    const src = coverFor(key, locale);
    if (!src.startsWith("/covers/")) continue;
    own++;
    assert.ok(existsSync(`public${src}`), src);
  }
assert.equal(own, 22);
console.log("covers: ok");
