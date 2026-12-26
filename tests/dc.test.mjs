// Real answers of the two libraries, cut to the fields we read.
import assert from "node:assert/strict";
import { parseDc } from "../lib/dc.ts";

const german = `<records><record><recordData><dc>
<dc:title>Harry Potter und der Stein der Weisen / Joanne K. Rowling. Aus dem Engl. von Klaus Fritz</dc:title>
<dc:creator>Rowling, J. K. [Verfasser]</dc:creator></dc></recordData></record></records>`;
const french = `<srw:records><srw:record><srw:recordData><oai_dc:dc>
<dc:title>Le petit prince / Antoine de Saint-Exupéry ; avec des aquarelles de l'auteur</dc:title>
<dc:creator>Saint-Exupéry, Antoine de (1900-1944). Auteur du texte</dc:creator></oai_dc:dc></srw:recordData></srw:record></srw:records>`;

assert.deepEqual(parseDc(german), [{ title: "Harry Potter und der Stein der Weisen", author: "J. K. Rowling" }]);
assert.deepEqual(parseDc(french), [{ title: "Le petit prince", author: "Antoine de Saint-Exupéry" }]);
assert.deepEqual(parseDc("<records/>"), []);
assert.equal(parseDc(`<recordData><dc:title>\u0098Die\u009c Bu\u0308cher &amp; ich</dc:title></recordData>`)[0].title, "Die Bücher & ich");
console.log("Library records: all good");
