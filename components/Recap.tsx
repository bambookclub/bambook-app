"use client";

import { useEffect, useState } from "react";
import { load, sendPicture, wrap } from "./StoryShare";

export type RecapCard = {
  title: string; total: number; finished: string; pages: string; pagesLabel: string; bestLabel: string;
  best: { title: string; cover: string; colour: string; rating: string }[];
  facts: [string, string][]; panda: string; level: string;
};

/** A 1080×1920 picture of the year, drawn on the phone itself. */
async function draw(card: RecapCard): Promise<Blob | null> {
  const style = getComputedStyle(document.documentElement);
  const colour = (name: string) => style.getPropertyValue(name).trim();
  const serif = colour("--serif"), sans = getComputedStyle(document.body).fontFamily;
  const sample = [card.title, card.finished, card.pagesLabel, card.pages, card.bestLabel, card.level, ...card.best.map((b) => b.title), ...card.facts.flat(), "BamBookClub 0123456789"].join(" ");
  await Promise.all([document.fonts.load(`700 60px ${serif}`, sample), document.fonts.load(`40px ${sans}`, sample), document.fonts.load(`700 40px ${sans}`, sample)]).catch(() => {});
  const [panda, ...covers] = await Promise.all([load(card.panda), ...card.best.map((b) => load(b.cover))]);
  const [{ QRCodeWriter, BarcodeFormat, EncodeHintType }] = await Promise.all([import("@zxing/library")]);

  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const c = canvas.getContext("2d");
  if (!c) return null;
  const text = (value: string, x: number, y: number, font: string, fill: string) => {
    c.font = font;
    c.fillStyle = fill;
    c.fillText(value, x, y);
  };
  const line = (value: string, width: number, font: string) => {
    c.font = font;
    return wrap(c, value, width, 1)[0] ?? "";
  };
  c.fillStyle = colour("--paper");
  c.fillRect(0, 0, 1080, 1920);
  c.textAlign = "center";
  text(card.title, 540, 140, `700 76px ${serif}`, colour("--ink"));
  // Books alone in the middle; with pages known, the two numbers stand side by side.
  const numbers: [string, string][] = [[String(card.total), card.finished], ...(card.pages ? [[card.pages, card.pagesLabel] as [string, string]] : [])];
  numbers.forEach(([value, label], i) => {
    const x = numbers.length > 1 ? 290 + i * 500 : 540;
    let size = numbers.length > 1 ? 180 : 280;
    c.font = `700 ${size}px ${serif}`;
    while (size > 80 && c.measureText(value).width > (numbers.length > 1 ? 440 : 940)) c.font = `700 ${(size -= 10)}px ${serif}`;
    text(value, x, 420, `700 ${size}px ${serif}`, colour("--bamboo"));
    text(label, x, 510, `46px ${sans}`, colour("--muted"));
  });

  // The three best-rated books, side by side.
  const w = 280, h = 420, gap = 40;
  if (card.best.length) text(card.bestLabel, 540, 630, `700 40px ${sans}`, colour("--ink"));
  const start = 540 - (card.best.length * w + (card.best.length - 1) * gap) / 2;
  card.best.forEach((book, i) => {
    const x = start + i * (w + gap), y = 670, cover = covers[i];
    c.save();
    c.beginPath();
    c.roundRect(x, y, w, h, [8, 18, 18, 8]);
    c.fillStyle = book.colour;
    c.fill();
    c.clip();
    if (cover && cover.naturalWidth > 40) {
      const scale = Math.max(w / cover.naturalWidth, h / cover.naturalHeight);
      c.drawImage(cover, x + (w - cover.naturalWidth * scale) / 2, y + (h - cover.naturalHeight * scale) / 2, cover.naturalWidth * scale, cover.naturalHeight * scale);
    } else {
      // Smaller letters until the longest word fits on the cover.
      let size = 36;
      c.font = `700 ${size}px ${serif}`;
      while (size > 22 && book.title.split(/\s+/).some((word) => c.measureText(word).width > w - 40)) c.font = `700 ${(size -= 2)}px ${serif}`;
      wrap(c, book.title, w - 40, 6).forEach((l, n) => text(l, x + w / 2, y + 80 + n * size * 1.2, `700 ${size}px ${serif}`, "#fff"));
    }
    c.restore();
    text(book.rating, x + w / 2, y + h + 56, `700 40px ${sans}`, colour("--shoot"));
  });

  let top = 1240;
  for (const [label, value] of card.facts) {
    text(label, 540, top, `32px ${sans}`, colour("--muted"));
    text(line(value, 940, `700 48px ${serif}`), 540, top + 54, `700 48px ${serif}`, colour("--ink"));
    top += 112;
  }

  // Bottom row: the reader's panda on the left, a code that opens the app on the right.
  const url = window.location.origin;
  c.textAlign = "left";
  if (panda) {
    const fit = Math.min(170 / panda.naturalWidth, 170 / panda.naturalHeight);
    c.drawImage(panda, 90, 1610, panda.naturalWidth * fit, panda.naturalHeight * fit);
    text(line(card.level, 360, `700 40px ${sans}`), 280, 1690, `700 40px ${sans}`, colour("--ink"));
  }
  text("BamBookClub", 280, 1750, `700 44px ${serif}`, colour("--bamboo"));
  text(window.location.host, 90, 1850, `30px ${sans}`, colour("--muted"));
  const code = new QRCodeWriter().encode(url, BarcodeFormat.QR_CODE, 0, 0, new Map([[EncodeHintType.MARGIN, 2]]));
  const size = 330, cell = size / code.getWidth(), qx = 1080 - 90 - size, qy = 1540;
  c.fillStyle = "#fff";
  c.fillRect(qx, qy, size, size);
  c.fillStyle = "#000";
  for (let y = 0; y < code.getHeight(); y++)
    for (let x = 0; x < code.getWidth(); x++) if (code.get(x, y)) c.fillRect(qx + x * cell, qy + y * cell, Math.ceil(cell), Math.ceil(cell));
  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

export default function Recap({ card, label, copied, note }: { card: RecapCard; label: string; copied: string; note: string }) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [link, setLink] = useState("");
  const key = JSON.stringify(card);

  // Drawn in advance: phones only open the share menu straight after a tap.
  useEffect(() => {
    let gone = false, made = "";
    draw(JSON.parse(key) as RecapCard)
      .then((blob) => {
        if (gone || !blob) return;
        setFile(new File([blob], "bambookclub.png", { type: "image/png" }));
        setPreview((made = URL.createObjectURL(blob)));
      })
      .catch(() => {});
    return () => { gone = true; if (made) URL.revokeObjectURL(made); };
  }, [key]);

  return (
    <div className="stack recap">
      {preview ? <img src={preview} alt={card.title} /> : <p className="muted">…</p>}
      <button type="button" className="button" disabled={!file} onClick={async () => { const url = await sendPicture(file, card.title, note); if (url) setLink(url); }}>{label}</button>
      {link && (
        <label role="status">{copied}
          <input readOnly value={link} onFocus={(e) => e.target.select()} />
        </label>
      )}
    </div>
  );
}
