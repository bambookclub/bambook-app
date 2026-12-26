// Walks the app in a phone-sized browser before it is published. Needs a finished
// `opennextjs-cloudflare build`; everything runs on a throw-away local database.
import { spawn, execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { chromium } from "playwright";

const config = "wrangler.local.jsonc";
const port = 8788;
const base = `http://localhost:${port}`;
const state = ".wrangler/screens";
// The AI binding needs a real Cloudflare sign-in, so the test runs without it.
writeFileSync(config, readFileSync("wrangler.jsonc", "utf8").split("\n").filter((l) => !/"ai"\s*:/.test(l)).join("\n"));
rmSync(state, { recursive: true, force: true });
const d1 = (...args) => execFileSync("npx", ["wrangler", "d1", ...args, "--local", "-c", config, "--persist-to", state], { stdio: "pipe" });
d1("migrations", "apply", "DB");
d1("execute", "DB", "--file", "tests/screens.seed.sql");
const server = spawn("npx", ["wrangler", "dev", "--local", "-c", config, "--port", String(port), "--persist-to", state, "--var", "GOOGLE_CLIENT_SECRET:local-dummy"], { stdio: "ignore", detached: true });

const problems = [];
const check = (ok, what) => { if (!ok) problems.push(what); };
let browser;
try {
  for (let i = 0; ; i++) {
    try { await fetch(base); break; } catch { if (i > 60) throw new Error("the app did not start"); await new Promise((r) => setTimeout(r, 1000)); }
  }
  browser = await chromium.launch();
  const phone = { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true };

  /** Nothing sticks out sideways, and no field is small enough to make an iPhone zoom in. */
  async function look(page, url) {
    const res = await page.goto(base + url, { waitUntil: "networkidle" });
    check(res.status() < 400, `${url}: answered ${res.status()}`);
    const { wide, small } = await page.evaluate(() => ({
      wide: document.documentElement.scrollWidth - innerWidth,
      small: [...document.querySelectorAll("input:not([type=hidden],[type=checkbox],[type=radio],[type=file]), select, textarea")]
        .filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16).map((e) => e.name || e.getAttribute("aria-label") || e.tagName),
    }));
    check(wide <= 0, `${url}: ${wide}px wider than the screen`);
    check(!small.length, `${url}: fields that zoom the iPhone: ${small.join(", ")}`);
  }

  const reader = await browser.newContext(phone);
  await reader.addCookies([{ name: "bb_session", value: "t1", url: base }]);
  const pages = ["", "/books", "/books/add", "/books/b0", "/books/b0/card", "/books/notes", "/books/top", "/swap", "/swap?tab=mine", "/friends",
    "/friends/00000000-0000-4000-8000-000000000002", "/friends/00000000-0000-4000-8000-000000000002/wishes", "/wishes", "/clubs",
    "/clubs/00000000-0000-4000-8000-000000000300", "/profile", "/account", "/feedback", "/year", "/rules", "/privacy"];
  const p = await reader.newPage();
  p.on("pageerror", (e) => problems.push(`${p.url()}: ${e.message}`));
  for (const lang of ["ru", "uk", "pl", "en", "de", "fr"]) for (const path of pages) await look(p, `/${lang}${path}`);

  // A newcomer: enters as a guest, types the first letters of a country and goes on.
  const fresh = await browser.newContext(phone);
  const g = await fresh.newPage();
  g.on("pageerror", (e) => problems.push(`${g.url()}: ${e.message}`));
  await look(g, "/ru");
  await g.locator('form[action="/auth/guest"] button').click();
  await g.waitForURL(/profile/);
  await g.waitForLoadState("networkidle");
  const country = g.getByRole("combobox").first();
  await country.fill("Пол");
  await country.blur();
  check((await g.locator('input[name="country"]').inputValue()) === "PL", "country: three letters did not pick Poland");
  await g.locator('input[name="adult"]').check();
  await g.locator('input[name="rules"]').check();
  await g.locator("details.edit form button.button").last().click();
  await g.waitForURL((u) => u.pathname.endsWith("/books"));

  // A search left unfinished is gone when the window is opened again, however it was left.
  const plus = () => g.locator("nav.tabs a.plus").click();
  const field = g.locator('input[name="q"]');
  const empty = async (how) => { await g.waitForTimeout(1500); check((await field.inputValue()) === "", `search kept the old words after ${how}`); };
  await plus(); await g.waitForURL(/add/);
  await field.fill("Дюна"); await g.waitForURL(/q=/);
  await g.locator("a.close").click(); await g.waitForURL((u) => !u.pathname.endsWith("/add"));
  await plus(); await g.waitForURL(/add/); await empty("the cross");
  await field.fill("Солярис"); await g.waitForURL(/q=/);
  await g.locator('nav.tabs a[href$="/profile"]').click(); await g.waitForURL(/profile/);
  await plus(); await g.waitForURL(/add/); await empty("the bottom menu");
  await field.fill("Лавр"); await g.waitForURL(/q=/);
  await plus(); await empty("the plus button on the same page");
  await field.fill("Ив");
  await plus(); await empty("the plus button after two letters");

  // A finished book is saved only with stars, and a second tap on them keeps them.
  await field.fill("Книга с оценкой"); await g.waitForURL(/q=/); await g.waitForTimeout(3000);
  await g.locator(".choices li:last-child button.pick").click();
  await g.locator(".where > button").last().click();
  const done = g.locator("dialog[open] > button.button");
  check(await done.isDisabled(), "a finished book could be saved without stars");
  await g.locator("dialog[open] .rate > span > button").nth(4).click();
  await g.locator("dialog[open] .rate .pair button").last().click();
  check((await g.locator('dialog[open] input[name="rating"]').inputValue()) === "5", "a second tap on five stars lost the rating");
  await done.click();
  await g.waitForURL(/\/card$/, { timeout: 15000 }).catch(() => problems.push("finishing a book with stars did not save it"));
} catch (e) {
  problems.push(e.message.split("\n")[0]);
} finally {
  await browser?.close();
  process.kill(-server.pid);
  rmSync(config, { force: true });
  rmSync(state, { recursive: true, force: true });
}
if (problems.length) { console.error(`${problems.length} problems:\n${problems.join("\n")}`); process.exit(1); }
console.log("Screens: all good");
