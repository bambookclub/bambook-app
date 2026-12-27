// Swear words and slurs in what others will read are shown as a first letter and stars.
// Matched from the start of a word, so that ordinary words containing the same letters stay.
const starts = [
  // en
  "fuck", "motherfuck", "shit(?!ake)", "bitch", "cunt", "asshole", "nigg(?:er|a)", "faggot", "whore",
  // ru, uk
  "ху[йяюё]", "хуе(?!в)", "хуї", "пизд", "бляд", "блят", "[её]б(?:ан|ат|ал[оа]|у[чт]|л)", "(?:за|на|вы|по|у|отъ|разъ)[её]б", "долбо[её]б", "мудак", "мудил", "пид[оа]р", "підор", "гандон", "йобан", "їбан", "єбан", "єбат", "(?:за|на|ви)їб",
  // pl
  "kurw", "skurwi", "skurwy", "chuj", "huj", "pierdol", "pierdal", "(?:s|wy|za|od)pierd[oa]l", "zajeb", "wyjeb", "jeban", "jebać", "pizd",
  // de
  "arschloch", "hurensohn", "wichser", "fotze", "schlampe", "schei(?:ß|ss)", "fick(?:en|t|er)?(?!\\p{L})",
  // fr
  "putain", "connard", "connasse", "salope", "encul", "merde", "pute(?!\\p{L})",
];
const whole = ["бля", "сука", "суки"];
const bad = new RegExp(`(?<!\\p{L})(?:(?:${starts.join("|")})\\p{L}*|(?:${whole.join("|")})(?!\\p{L}))`, "giu");

export const clean = (text: string) => text.replace(bad, (word) => word[0] + "***");

/** Columns that other people read. Private notes, book titles and authors stay as written. */
const shown: Record<string, string[]> = {
  profiles: ["display_name"], reactions: ["body"], recommendations: ["message"], clubs: ["name"], club_posts: ["body"],
  offers: ["name", "note"], offer_requests: ["name"], offer_messages: ["body"], wishes: ["note"], reviews: ["body"],
};

export function cleanRow<T extends Record<string, unknown>>(table: string, row: T): T {
  const columns = shown[table]?.filter((c) => typeof row[c] === "string");
  return columns?.length ? { ...row, ...Object.fromEntries(columns.map((c) => [c, clean(row[c] as string)])) } : row;
}
