// Records of the German and French national libraries (Dublin Core XML).
const entity: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const text = (xml: string) =>
  xml
    .replace(/&(#x?[0-9a-f]+|\w+);/gi, (all, e: string) => (e[0] === "#" ? String.fromCodePoint(Number(`0${e.slice(1)}`)) : entity[e] ?? all))
    // marks the German library puts around "Der", "Die" so that lists skip them
    .replace(/[\u0098\u009c¬]/g, "")
    .normalize("NFC")
    .trim();

const fields = (record: string, name: string) => [...record.matchAll(new RegExp(`<dc:${name}[^>]*>([^<]*)</dc:${name}>`, "g"))].map((m) => text(m[1]));

/** "Surname, Given [Verfasser]" and "Surname, Given (1900-1944). Auteur du texte" both become "Given Surname". */
function person(creator: string) {
  const name = creator.replace(/\s*[[(].*$/, "").replace(/\.\s+(Auteur|Traducteur|Illustrateur|Préfacier|Éditeur).*$/, "").trim();
  const [surname, given] = name.split(", ");
  return given ? `${given} ${surname}` : name;
}

export function parseDc(xml: string): { title: string; author: string }[] {
  return xml.split(/<(?:\w+:)?recordData>/).slice(1).flatMap((record) => {
    // "Title : subtitle / statement of responsibility"
    const title = (fields(record, "title")[0] ?? "").split(" / ")[0].split(" : ")[0].trim().slice(0, 300);
    const creators = fields(record, "creator");
    const author = creators.find((c) => /\[Verfasser|Auteur du texte/.test(c)) ?? creators[0] ?? "";
    return title ? [{ title, author: person(author) }] : [];
  });
}
