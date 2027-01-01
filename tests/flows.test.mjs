// A tester's tasks, done by tapping, including the taps a person makes by mistake. Each bug a
// reader finds gets a step here. Needs a finished `opennextjs-cloudflare build`; the database is
// thrown away. Catalogues may or may not answer, so only hand-typed books are added.
// BROWSER=webkit runs it on the engine of iPhone and iPad Safari.
import { spawn, execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import * as playwright from "playwright";

const engine = process.env.BROWSER || "chromium";
const config = "wrangler.local.jsonc";
const port = 8789;
const base = `http://localhost:${port}`;
const state = ".wrangler/flows";
writeFileSync(config, readFileSync("wrangler.jsonc", "utf8").split("\n").filter((l) => !/"ai"\s*:/.test(l)).join("\n"));
rmSync(state, { recursive: true, force: true });
const d1 = (...args) => execFileSync("npx", ["wrangler", "d1", ...args, "--local", "-c", config, "--persist-to", state], { stdio: "pipe" }).toString();
d1("migrations", "apply", "DB");
d1("execute", "DB", "--file", "tests/screens.seed.sql");
const server = spawn("npx", ["wrangler", "dev", "--local", "-c", config, "--port", String(port), "--persist-to", state, "--var", "GOOGLE_CLIENT_SECRET:local-dummy"], { stdio: "ignore", detached: true });
const rows = (sql) => JSON.parse(d1("execute", "DB", "--json", "--command", sql))[0].results;

const problems = [];
let browser;
try {
  for (let i = 0; ; i++) {
    try { await fetch(base); break; } catch { if (i > 60) throw new Error("the app did not start"); await new Promise((r) => setTimeout(r, 1000)); }
  }
  browser = await playwright[engine].launch();
  const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, ...(engine !== "firefox" && { isMobile: true }) };
  const context = await browser.newContext(phone);
  // WebKit keeps a "secure" cookie off plain http, so the reader's is set by hand.
  await context.addCookies([{ name: "bb_session", value: "t1", url: base }]);
  const page = await context.newPage();
  page.on("pageerror", (e) => problems.push(`${page.url()}: ${e.message}`));

  const task = async (name, run) => {
    try {
      await run();
      // The page loads its neighbours ahead; leaving in the middle of that reads as an error in Safari.
      await page.waitForTimeout(1000);
      console.log("ok   ", name);
    } catch (e) { problems.push(`${name}: ${e.message.split("\n")[0]}`); console.log("FAIL ", name); console.log("      page showed:", (await page.locator("main").innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 400)); }
  };
  const equal = (got, wanted, what) => { if (got !== wanted) throw new Error(`${what}: ${JSON.stringify(got)} instead of ${JSON.stringify(wanted)}`); };
  const books = (title) => rows(`select status, rating, isbn from books where title = '${title}'`);
  const open = (path) => page.goto(base + path, { waitUntil: "networkidle" });
  const missing = () => page.locator(".choices strong", { hasText: "Нет в списке" });
  const boxes = () => page.locator(".choices input");
  const place = (name) => page.locator(".where").getByRole("button", { name, exact: true });

  /** Search for something and open the boxes for a book typed by hand. */
  async function byHand(title, search = title) {
    await open("/ru/books/add");
    await page.locator("input[name=q]").fill(search);
    await missing().waitFor({ timeout: 40000 });
    await missing().click();
    await boxes().first().fill(title);
  }

  for (const [name, status, title] of [["Хочу прочитать", "planned", "Ручная один"], ["Читаю", "reading", "Ручная два"]]) {
    await task(`a book typed by hand goes to «${name}»`, async () => {
      await byHand(title);
      await place(name).click();
      await page.waitForURL(/\/books\?tab=/);
      equal(books(title)[0]?.status, status, "status");
    });
  }

  await task("a finished book typed by hand asks for stars first", async () => {
    await byHand("Ручная три");
    await place("Прочитано").click();
    const done = page.locator("dialog[open] button.button");
    equal(await done.isDisabled(), true, "done without stars is disabled");
    await page.locator('dialog[open] .rate button[aria-label$=": 4"]').click();
    await done.click();
    await page.waitForURL(/\/card$/);
    equal(books("Ручная три")[0]?.rating, 4, "rating");
  });

  await task("the cross only closes the boxes, and the words are still there", async () => {
    await byHand("Передумал");
    await missing().click();
    equal(await boxes().count(), 0, "boxes after closing");
    await missing().click();
    equal(await boxes().first().inputValue(), "Передумал", "title after opening again");
  });

  await task("opening the boxes again never counts the searched words as a second book", async () => {
    await byHand("Другая книга", "Искомые слова");
    await missing().click();
    equal(await page.locator(".chosen").count(), 0, "nothing chosen after closing");
  });

  await task("«done» on the keyboard adds nothing and keeps the page", async () => {
    await byHand("Клавиатура");
    await boxes().first().press("Enter");
    await page.waitForTimeout(1000);
    equal(books("Клавиатура").length, 0, "books");
    equal(await boxes().first().inputValue(), "Клавиатура", "title");
  });

  await task("a search that answers late does not wipe what is typed", async () => {
    await byHand("Набрано руками", "Первые слова");
    await page.locator("input[name=q]").fill("Первые слова и ещё несколько");
    await page.waitForURL(/%D0%B5%D1%89/, { timeout: 40000 });
    await page.waitForTimeout(1000);
    equal(await boxes().first().inputValue().catch(() => "(gone)"), "Набрано руками", "title");
  });

  await task("two quick taps add one book", async () => {
    await byHand("Двойное нажатие");
    await place("Читаю").dblclick();
    await page.waitForURL(/\/books\?tab=/);
    await page.waitForTimeout(1500);
    equal(books("Двойное нажатие").length, 1, "books");
  });

  await task("an unknown barcode: the reader types the title and the number stays with it", async () => {
    await open("/ru/books/add?q=9799999999990");
    await page.getByText("По штрихкоду не нашли").first().waitFor({ timeout: 40000 });
    await page.locator("input[name=q]").fill("Книга со штрихкодом");
    await missing().waitFor({ timeout: 40000 });
    await missing().click();
    await place("Читаю").click();
    await page.waitForURL(/\/books\?tab=/);
    equal(books("Книга со штрихкодом")[0]?.isbn, "9799999999990", "isbn");
  });

  await task("pages, then percent with a comma", async () => {
    const id = rows("select id from books where title = 'Ручная два'")[0].id;
    await open(`/ru/books/${id}`);
    const box = page.locator(".reading");
    await box.locator("input[name=pos]").fill("40");
    await box.locator("input[name=total]").fill("320");
    await box.locator("button.button").click();
    await box.getByText("Страница 40 из 320").waitFor();
    await box.locator("input[value=percent]").check();
    await box.locator("input[name=pos]").fill("24,65");
    await box.locator("button.button").click();
    await box.getByText("Прочитано 24,65%").waitFor();
  });

  await task("a page past the end is refused with words, not saved", async () => {
    const id = rows("select id from books where title = 'Ручная два'")[0].id;
    await open(`/ru/books/${id}`);
    const box = page.locator(".reading");
    await box.locator("input[value=page]").check();
    await box.locator("input[name=pos]").fill("500");
    await box.locator("input[name=total]").fill("320");
    await box.locator("button.button").click();
    await page.getByRole("alert").first().waitFor();
    equal(rows(`select count(*) n from reading_log where book_id = '${id}' and pos = 500`)[0].n, 0, "marks");
  });

  await task("added from «want to read», the book goes there without asking again", async () => {
    await open("/ru/books?tab=planned");
    await page.getByRole("link", { name: "+ Добавить в «Хочу прочитать»" }).first().click();
    await page.waitForURL(/to=planned/);
    await page.locator("input[name=q]").fill("Книга из вкладки");
    await missing().waitFor({ timeout: 40000 });
    await missing().click();
    equal(await page.locator(".where button").count(), 1, "buttons");
    await place("Хочу прочитать").click();
    await page.waitForURL(/tab=planned/);
    equal(books("Книга из вкладки")[0]?.status, "planned", "status");
  });

  // Whatever a reader adds, the reader can put right.
  const save = (field) => page.locator("form").filter({ has: page.locator(field) }).first().locator("button.button").click();
  await task("a misspelt author and a note are corrected", async () => {
    await open("/ru/books/b0");
    await page.locator("details.edit > summary").click();
    await page.locator("input[name=author]").fill("Михаил Булгаков");
    await save("input[name=author]");
    await page.getByText("Михаил Булгаков").first().waitFor();
    equal(rows("select author from books where id = 'b0'")[0].author, "Михаил Булгаков", "author");
    await open("/ru/books/b0?tab=notes");
    await page.locator(".cards li summary", { hasText: "Изменить" }).click();
    await page.locator(".cards li textarea").fill("Исправленная цитата");
    await page.locator(".cards li button.button").click();
    await page.locator(".cards li .note", { hasText: "Исправленная цитата" }).waitFor();
  });

  await task("too much reading time and a wrong page mark are put right", async () => {
    d1("execute", "DB", "--command", "update books set minutes = 500 where id = 'b1'");
    await open("/ru/books/b1");
    await page.locator("details.edit > summary").click();
    await page.locator("input[name=minutes]").fill("50");
    await save("input[name=minutes]");
    await page.waitForTimeout(1500);
    equal(rows("select minutes from books where id = 'b1'")[0].minutes, 50, "minutes");
    await open("/ru/books/b1");
    await page.locator("details.edit > summary").click();
    await page.getByText("Отметки страниц").click();
    const first = page.locator(".edit .cards li").first();
    await first.locator("summary").click();
    await first.locator("button").click();
    await page.waitForTimeout(1500);
    equal(rows("select count(*) n from reading_log where book_id = 'b1'")[0].n, 2, "marks left");
  });

  await task("a club is renamed", async () => {
    await open("/ru/clubs/00000000-0000-4000-8000-000000000300");
    await page.getByText("Переименовать").click();
    await page.locator("input[name=name]").fill("Клуб пятничных читателей");
    await save("input[name=name]");
    await page.getByRole("heading", { name: "Клуб пятничных читателей" }).waitFor();
  });

  await task("a book another reader typed by hand is found by its name", async () => {
    d1("execute", "DB", "--command", "insert into books (user_id, title, author) select id, 'Редкая книга соседа', 'Сосед' from users where id <> (select user_id from sessions limit 1) limit 1");
    await open(`/ru/books/add?q=${encodeURIComponent("Редкая книга соседа")}`);
    await page.locator(".choices strong", { hasText: "Редкая книга соседа" }).waitFor({ timeout: 40000 });
  });

  await task("«back» after adding does not add twice", async () => {
    await byHand("Назад после добавления");
    await place("Читаю").click();
    await page.waitForURL(/\/books\?tab=/);
    await page.goBack({ waitUntil: "networkidle" });
    await page.waitForTimeout(1000);
    equal(books("Назад после добавления").length, 1, "books");
  });

  await task("the «fixed» message is gone for good after «Прочитано»", async () => {
    d1("execute", "DB", "--command", "insert or replace into page_errors (user_id, page, fixed_at) select user_id, '/books', '2026-12-30' from sessions limit 1");
    const button = () => page.getByRole("link", { name: /Уведомления · \+1/ });
    await open("/ru/books");
    await button().click();
    await page.getByRole("button", { name: "Прочитано" }).click();
    await page.waitForURL(/\/ru\/books$/);
    await button().waitFor({ state: "detached" });
    await open("/ru/books");
    equal(await button().count(), 0, "button after reload");
    await open("/ru/inbox");
    equal(await page.getByRole("button", { name: "Прочитано" }).count(), 0, "message after reload");
  });

  // Every window that opens over the page closes with a tap beside it, on every page it lives on.
  d1("execute", "DB", "--command", "update profiles set avatar = 'data:image/jpeg;base64,/9j/4AAQ' where id = (select user_id from sessions limit 1)");
  // A finger is not a pixel: WebKit moves a tap onto a link that is near, so «beside» means a bare spot.
  const bare = (window) => window.evaluate((box) => {
    const taken = (x, y) => { const at = document.elementFromPoint(x, y); return !at || box.contains(at) || at.closest("a, button, summary, select, input, textarea, label"); };
    for (let y = 80; y < innerHeight - 120; y += 10) for (const x of [28, innerWidth / 2, innerWidth - 28]) {
      if ([-24, 0, 24].every((dx) => [-24, 0, 24].every((dy) => !taken(x + dx, y + dy)))) return [x, y];
    }
    throw new Error("no bare spot on the page");
  });
  const shut = async (opener, window, x, y) => {
    await opener.click();
    await window.waitFor();
    const before = page.url();
    const [atX, atY] = x === undefined ? await bare(window) : [x, y];
    await page.touchscreen.tap(atX, atY);
    await window.waitFor({ state: "hidden", timeout: 3000 });
    equal(page.url(), before, "page after the tap");
  };
  await task("a tap beside closes the account window on the home page", async () => {
    await open("/ru");
    await shut(page.locator("details.me > summary"), page.locator("details.me > div"));
  });
  await task("a tap beside closes the three dots", async () => {
    await open("/ru/books");
    await shut(page.locator(".tabs .dots > summary"), page.locator(".tabs .dots > div"));
  });
  await task("a tap beside closes the photo window", async () => {
    await open("/ru/profile");
    await shut(page.locator(".badge-menu > summary"), page.locator(".badge-menu > div"));
  });
  await task("a tap beside closes the sharing code, a tap inside does not", async () => {
    await open("/ru");
    await page.locator(".share-app").click();
    const box = page.locator("dialog.qr");
    await box.locator("p").click();
    equal(await box.isVisible(), true, "open after a tap inside");
    await page.touchscreen.tap(8, 30);
    await box.waitFor({ state: "hidden", timeout: 3000 });
  });
  await task("a tap beside closes the sheet that shares a book", async () => {
    const [{ id }] = rows("select id from books where user_id = (select user_id from sessions limit 1) and status = 'finished' limit 1");
    await open(`/ru/books/${id}/card`);
    await shut(page.getByRole("button", { name: "Поделиться", exact: true }), page.locator("dialog.send"), 195, 8);
  });
  await task("a tap beside closes the rating sheet", async () => {
    await byHand("Окно оценки");
    await shut(place("Прочитано"), page.locator("dialog.sheet[open]"), 195, 8);
  });

  await task("the card of the book in hand leads to marking pages by a plain button", async () => {
    await open("/ru/timer");
    await page.getByRole("link", { name: "Отметить прочитанное" }).first().click();
    await page.locator('#mark input[name="pos"]').waitFor();
  });
  await task("finished books can be counted for one year", async () => {
    await open("/ru/books");
    // A tap on the tab opens the shelf; on the open tab the next tap falls on the list itself.
    const tab = page.getByRole("tab", { name: /Прочитано/ });
    if ((await tab.getAttribute("aria-selected")) !== "true") await tab.click();
    const choice = page.getByRole("combobox", { name: "Прочитано" });
    await choice.selectOption("2026");
    const shown = Number((await choice.locator("option:checked").innerText()).split("·")[1]);
    equal(await page.locator('[role="tabpanel"]:not([hidden]) .bookcase a:not(.next-book)').count(), shown, "covers of 2026");
  });
  await task("a visitor is offered Google sign-in only, no guest entry", async () => {
    const visitor = await browser.newContext(phone);
    const p = await visitor.newPage();
    await p.goto(`${base}/ru`, { waitUntil: "networkidle" });
    await p.getByRole("button", { name: "Войти через Google" }).waitFor();
    equal(await p.locator('form[action="/auth/guest"]').count(), 0, "guest forms");
  });
} finally {
  await browser?.close();
  process.kill(-server.pid);
  rmSync(config, { force: true });
}
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log(`Tasks on ${engine}: all good`);
