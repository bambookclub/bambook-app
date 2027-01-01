// Walks the app in a phone-sized browser before it is published. Needs a finished
// `opennextjs-cloudflare build`; everything runs on a throw-away local database.
import { spawn, execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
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

// A pretend camera: two seconds of nothing, then a book's barcode, the way a phone is aimed.
const isbn = "9780306406157";
const film = join(tmpdir(), "barcode.y4m");
{
  const L = "0001101 0011001 0010011 0111101 0100011 0110001 0101111 0111011 0110111 0001011".split(" ");
  const R = L.map((x) => [...x].map((c) => (c === "0" ? "1" : "0")).join(""));
  const G = R.map((x) => [...x].reverse().join(""));
  const sides = "LLLLLL LLGLGG LLGGLG LLGGGL LGLLGG LGGLLG LGGGLL LGLGLG LGLGGL LGGLGL".split(" ")[+isbn[0]];
  const bits = "101" + [...isbn.slice(1, 7)].map((d, i) => (sides[i] === "L" ? L : G)[+d]).join("") + "01010" + [...isbn.slice(7)].map((d) => R[+d]).join("") + "101";
  const [width, height, module] = [1280, 720, 4];
  const frame = (code) => {
    const luma = Buffer.alloc(width * height, 120);
    if (code) for (let y = 260; y < 460; y++) {
      const left = (width - bits.length * module) / 2;
      luma.fill(235, y * width + left - 60, y * width + left + bits.length * module + 60);
      if (y > 280 && y < 440) [...bits].forEach((b, i) => b === "1" && luma.fill(16, y * width + left + i * module, y * width + left + (i + 1) * module));
    }
    return Buffer.concat([Buffer.from("FRAME\n"), luma, Buffer.alloc(width * height / 2, 128)]);
  };
  writeFileSync(film, Buffer.concat([Buffer.from(`YUV4MPEG2 W${width} H${height} F10:1 Ip A1:1 C420jpeg\n`), ...Array(20).fill(frame(false)), ...Array(20).fill(frame(true))]));
}

const problems = [];
const check = (ok, what) => { if (!ok) problems.push(what); };
let browser;
try {
  for (let i = 0; ; i++) {
    try { await fetch(base); break; } catch { if (i > 60) throw new Error("the app did not start"); await new Promise((r) => setTimeout(r, 1000)); }
  }
  browser = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", `--use-file-for-fake-video-capture=${film}`] });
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
  const pages = ["", "/books", "/books/add", "/books/add?q=9786178691547", "/books/b0", "/books/b1", "/reading", "/books/b0/card", "/books/notes", "/books/top", "/about", "/similar", "/swap", "/swap?tab=mine", "/friends",
    "/friends/00000000-0000-4000-8000-000000000002", "/friends/00000000-0000-4000-8000-000000000002/wishes", "/wishes", "/clubs",
    "/clubs/00000000-0000-4000-8000-000000000300", "/profile", "/notices", "/timer", "/account", "/feedback", "/year", "/year?y=2026", "/rules", "/privacy", "/delete-account"];
  const p = await reader.newPage();
  p.on("pageerror", (e) => problems.push(`${p.url()}: ${e.message}`));
  for (const lang of ["ru", "uk", "pl", "en", "de", "fr"]) for (const path of pages) await look(p, `/${lang}${path}`);

  // The camera keeps looking until the barcode comes into view.
  await reader.grantPermissions(["camera"]);
  await p.goto(`${base}/ru/books/add`, { waitUntil: "networkidle" });
  await p.locator(".scanner button").click();
  await p.waitForURL(new RegExp(`q=${isbn}`), { timeout: 30000 }).catch(() => problems.push("the camera did not read a barcode shown after a moment"));

  // A newcomer: signed in for the first time, types the first letters of a country and goes on.
  const fresh = await browser.newContext(phone);
  const g = await fresh.newPage();
  g.on("pageerror", (e) => problems.push(`${g.url()}: ${e.message}`));
  await look(g, "/ru");
  check((await g.locator('form[action="/auth/guest"]').count()) === 0, "the guest entry is still offered");
  await fresh.addCookies([{ name: "bb_session", value: "t9", url: base }]);
  await look(g, "/ru/profile?next=%2Fru%2Fbooks");
  const country = g.getByRole("combobox").first();
  // An iPhone leaves the field before the tap on a country arrives.
  await country.tap();
  await country.fill("и");
  await country.blur();
  await g.waitForTimeout(100);
  await g.getByRole("option").first().tap();
  check((await g.locator('input[name="country"]').inputValue()) !== "", "country: a tap on the list did not fill the field");
  await country.fill("Пол");
  await country.blur();
  check((await g.locator('input[name="country"]').inputValue()) === "PL", "country: three letters did not pick Poland");
  await g.locator('input[name="adult"]').check();
  await g.locator('input[name="rules"]').check();
  check((await g.locator('input[name="similar"]:checked').count()) === 0, "the answer about similar readers is chosen in advance");
  await g.locator('input[name="similar"][value="no"]').check();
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
  // A double tap saves once.
  await p.goto(`${base}/ru/clubs`, { waitUntil: "networkidle" });
  await p.fill('input[name="name"]', "Один клуб");
  await p.getByRole("button", { name: "Создать" }).dblclick();
  await p.waitForTimeout(2500);
  await p.goto(`${base}/ru/clubs`, { waitUntil: "networkidle" });
  check((await p.locator("main").getByText("Один клуб").count()) === 1, "a double tap made two clubs");

  // One very long word stays on the screen.
  await p.goto(`${base}/ru/wishes`, { waitUntil: "networkidle" });
  await p.fill('input[name="title"]', "Ы".repeat(120));
  await p.getByRole("button", { name: "Добавить", exact: true }).click();
  await p.waitForTimeout(2000);
  await look(p, "/ru/wishes");

  // A wrong address answers in the reader's language, with a way home.
  await p.goto(`${base}/uk/nothing-here`, { waitUntil: "networkidle" });
  check((await p.locator('main a[href="/uk"]').count()) === 1, "no way home from a wrong address");

  // Without internet the app's own page appears.
  await p.goto(`${base}/ru`, { waitUntil: "networkidle" });
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.waitForTimeout(1000);
  await reader.setOffline(true);
  await p.reload().catch(() => {});
  check((await p.locator("body").innerText().catch(() => "")).includes("Нет интернета"), "no offline page without internet");
  await reader.setOffline(false);
} catch (e) {
  problems.push(e.message.split("\n")[0]);
} finally {
  await browser?.close();
  process.kill(-server.pid);
  rmSync(config, { force: true });
  rmSync(film, { force: true });
  rmSync(state, { recursive: true, force: true });
}
if (problems.length) { console.error(`${problems.length} problems:\n${problems.join("\n")}`); process.exit(1); }
console.log("Screens: all good");
