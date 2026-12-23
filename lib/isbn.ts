/** A 13-digit book barcode (978/979 with a valid check digit), or "" if the text is something else. ISBN-10 is converted. */
export function toIsbn(text: string): string {
  let v = text.replace(/[\s-]/g, "").toUpperCase();
  const check = (twelve: string) => String((10 - ([...twelve].reduce((s, d, i) => s + Number(d) * (i % 2 ? 3 : 1), 0) % 10)) % 10);
  if (/^\d{9}[\dX]$/.test(v)) {
    const sum = [...v].reduce((s, d, i) => s + (d === "X" ? 10 : Number(d)) * (10 - i), 0);
    if (sum % 11) return "";
    v = `978${v.slice(0, 9)}`;
    return v + check(v);
  }
  return /^97[89]\d{10}$/.test(v) && check(v.slice(0, 12)) === v[12] ? v : "";
}
