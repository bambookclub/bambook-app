export type Imported = { title: string; author: string; status: "finished" | "reading" | "planned" | "dropped"; rating: number | null; finished_on: string | null };

/** Rows of a comma, semicolon or tab separated file, with quoted fields. */
export function parseCsv(text: string) {
  const first = text.slice(0, text.indexOf("\n") + 1 || text.length);
  const sep = [",", ";", "\t"].sort((a, b) => first.split(b).length - first.split(a).length)[0];
  const rows: string[][] = [[""]];
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const row = rows[rows.length - 1];
    if (quoted) {
      if (c !== '"') row[row.length - 1] += c;
      else if (text[i + 1] === '"') { row[row.length - 1] += '"'; i++; }
      else quoted = false;
    } else if (c === '"' && !row[row.length - 1]) quoted = true;
    else if (c === sep) row.push("");
    else if (c === "\n") rows.push([""]);
    else if (c !== "\r") row[row.length - 1] += c;
  }
  return rows.filter((r) => r.some((v) => v.trim()));
}

const names = {
  title: ["title", "book title", "название", "назва", "tytuł", "titel", "titre"],
  author: ["author", "authors", "автор", "autor", "auteur"],
  rating: ["my rating", "star rating", "rating", "оценка", "оцінка", "ocena", "bewertung", "note"],
  shelf: ["exclusive shelf", "read status", "status", "shelf", "статус"],
  date: ["date read", "last date read", "finished", "end date", "date finished", "дата прочтения"],
};

/** Books from a Goodreads export or any table with a title column; null when there is no such column. */
export function readBooks(text: string): Imported[] | null {
  const [head, ...rows] = parseCsv(text.replace(/^\uFEFF/, ""));
  if (!head) return null;
  const at = (key: keyof typeof names) => names[key].map((n) => head.findIndex((h) => h.trim().toLowerCase() === n)).find((i) => i >= 0) ?? -1;
  const [title, author, rating, shelf, date] = (["title", "author", "rating", "shelf", "date"] as const).map(at);
  if (title < 0) return null;
  return rows.map((r) => {
    const value = (i: number) => (i < 0 ? "" : (r[i] ?? "").trim());
    const where = value(shelf).toLowerCase();
    const status = /to.?read|want|planned|wish/.test(where) ? "planned" : /currently|reading/.test(where) ? "reading" : /dnf|did.not.finish|dropped|abandon/.test(where) ? "dropped" : "finished";
    const stars = Math.round(Number(value(rating).replace(",", ".")) * 2) / 2;
    const day = /^(\d{4})[-/.](\d\d)[-/.](\d\d)/.exec(value(date));
    return {
      title: value(title).slice(0, 300), author: value(author).slice(0, 300), status,
      rating: stars >= 0.5 && stars <= 5 ? stars : null,
      finished_on: status === "finished" && day ? `${day[1]}-${day[2]}-${day[3]}` : null,
    } satisfies Imported;
  }).filter((b) => b.title);
}
