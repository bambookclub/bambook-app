"use client";

import { useEffect, useState } from "react";

export type StoryData = { title: string; author: string; rating: number; done: string; cover: string; colour: string; panda: string; count: string };
type Story = StoryData;
type Props = Story & { label: string; copied: string; text?: string };

export const load = (src: string) =>
  new Promise<HTMLImageElement | null>((resolve) => {
    if (!src) return resolve(null);
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });

/** Words onto as few lines as fit the width; what does not fit ends in "…". */
export function wrap(c: CanvasRenderingContext2D, text: string, width: number, max: number) {
  const lines: string[] = [];
  for (const word of text.split(/\s+/)) {
    const last = lines[lines.length - 1];
    if (last !== undefined && c.measureText(`${last} ${word}`).width <= width) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  const kept = lines.slice(0, max);
  if (lines.length > max) kept[max - 1] += "…";
  return kept.map((line) => {
    if (c.measureText(line).width <= width) return line;
    while (line && c.measureText(`${line}…`).width > width) line = line.slice(0, -1);
    return `${line}…`;
  });
}

/** A 1080×1920 story, drawn on the phone itself. */
async function draw(s: Story): Promise<Blob | null> {
  const style = getComputedStyle(document.documentElement);
  const colour = (name: string) => style.getPropertyValue(name).trim();
  const serif = colour("--serif"), sans = getComputedStyle(document.body).fontFamily;
  const sample = `${s.title} ${s.author} ${s.done} ${s.count} BamBookClub`;
  await Promise.all([document.fonts.load(`700 60px ${serif}`, sample), document.fonts.load(`40px ${sans}`, sample), document.fonts.load(`700 40px ${sans}`, sample)]).catch(() => {});
  const [cover, panda] = await Promise.all([load(s.cover), load(s.panda)]);

  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const c = canvas.getContext("2d");
  if (!c) return null;
  const text = (value: string, y: number, font: string, fill: string, x = 540) => {
    c.font = font;
    c.fillStyle = fill;
    c.fillText(value, x, y);
  };
  c.fillStyle = colour("--paper");
  c.fillRect(0, 0, 1080, 1920);
  c.textAlign = "center";
  text(s.done, 150, `40px ${sans}`, colour("--muted"));

  // The book: its real cover when a catalogue has one (and not a tiny placeholder), else a plain one.
  const x = 240, y = 220, w = 600, h = 900;
  c.save();
  c.shadowColor = "rgba(0,0,0,.55)";
  c.shadowBlur = 90;
  c.shadowOffsetY = 40;
  c.beginPath();
  c.roundRect(x, y, w, h, [12, 28, 28, 12]);
  c.fillStyle = s.colour;
  c.fill();
  c.restore();
  if (cover && cover.naturalWidth > 40) {
    c.save();
    c.beginPath();
    c.roundRect(x, y, w, h, [12, 28, 28, 12]);
    c.clip();
    const scale = Math.max(w / cover.naturalWidth, h / cover.naturalHeight);
    c.drawImage(cover, x + (w - cover.naturalWidth * scale) / 2, y + (h - cover.naturalHeight * scale) / 2, cover.naturalWidth * scale, cover.naturalHeight * scale);
    c.restore();
  } else {
    c.fillStyle = "rgba(0,0,0,.2)";
    c.fillRect(x, y, 32, h);
    c.textAlign = "left";
    // Smaller letters until the longest word fits on the cover.
    let size = 80;
    c.font = `700 ${size}px ${serif}`;
    while (size > 40 && s.title.split(/\s+/).some((word) => c.measureText(word).width > w - 130)) c.font = `700 ${(size -= 4)}px ${serif}`;
    wrap(c, s.title, w - 130, 6).forEach((line, i) => text(line, y + 150 + i * size * 1.15, c.font, "#fff", x + 76));
    c.textAlign = "center";
  }

  c.font = `700 72px ${serif}`;
  let top = 1240;
  for (const line of wrap(c, s.title, 940, 2)) {
    text(line, top, `700 72px ${serif}`, colour("--ink"));
    top += 84;
  }
  if (s.author) {
    c.font = `40px ${sans}`;
    text(wrap(c, s.author, 940, 1)[0], top - 16, c.font, colour("--muted"));
  }

  if (s.rating > 0) {
    c.font = `104px ${sans}`;
    const stars = "★★★★★";
    const width = c.measureText(stars).width, left = 540 - width / 2, base = top + 110;
    c.textAlign = "left";
    text(stars, base, c.font, colour("--line"), left);
    c.save();
    c.beginPath();
    c.rect(left, base - 120, (width * s.rating) / 5, 160);
    c.clip();
    text(stars, base, c.font, colour("--shoot"), left);
    c.restore();
    c.textAlign = "center";
  }

  if (panda && s.count) {
    c.font = `700 40px ${sans}`;
    const width = c.measureText(s.count).width + 240, left = 540 - width / 2;
    c.beginPath();
    c.roundRect(left, 1540, width, 180, 90);
    c.fillStyle = colour("--surface");
    c.fill();
    const fit = Math.min(150 / panda.naturalWidth, 150 / panda.naturalHeight);
    c.drawImage(panda, left + 25, 1555, panda.naturalWidth * fit, panda.naturalHeight * fit);
    c.textAlign = "left";
    text(s.count, 1645, c.font, colour("--ink"), left + 190);
    c.textAlign = "center";
  }

  text("BamBookClub", 1810, `700 64px ${serif}`, colour("--bamboo"));
  text(window.location.host, 1868, `34px ${sans}`, colour("--muted"));
  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

/** The picture goes to the phone's share menu; returns the link when it had to be copied instead. */
export async function sendPicture(file: File | null, title: string, note = "") {
  // The app's front page; it opens in the receiver's own language.
  const url = window.location.origin;
  try {
    if (file && navigator.canShare?.({ files: [file] })) return void (await navigator.share({ files: [file], text: note ? `${note}\n${url}` : url }));
    if (navigator.share) return void (await navigator.share({ title, url, text: note || undefined }));
    // A computer without a share menu: keep the picture and copy the link.
    if (file) {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(file);
      a.download = file.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }
    await navigator.clipboard.writeText(note ? `${note}\n${url}` : url);
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") return;
  }
  return url;
}

export default function StoryShare({ label, copied, text, ...story }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [link, setLink] = useState("");
  const { title, author, rating, done, cover, colour, panda, count } = story;

  // Drawn in advance: phones only open the share menu straight after a tap.
  useEffect(() => {
    let gone = false;
    setFile(null);
    draw({ title, author, rating, done, cover, colour, panda, count })
      .then((blob) => !gone && blob && setFile(new File([blob], "bambookclub.png", { type: "image/png" })))
      .catch(() => {});
    return () => { gone = true; };
  }, [title, author, rating, done, cover, colour, panda, count]);

  async function share() {
    const url = await sendPicture(file, title, text);
    if (url) setLink(url);
  }

  return (
    <div className="stack">
      <button type="button" className="button" onClick={share}>{label}</button>
      {link && (
        <label role="status">{copied}
          <input readOnly value={link} onFocus={(e) => e.target.select()} />
        </label>
      )}
    </div>
  );
}
