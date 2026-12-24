"use client";

import { useState, useTransition } from "react";

/** The phone's own picture, cut to the shape of a book and made small before it is sent. */
async function shrink(file: File) {
  const image = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = 360;
  canvas.height = 540;
  const scale = Math.max(360 / image.width, 540 / image.height);
  canvas.getContext("2d")!.drawImage(image, (360 - image.width * scale) / 2, (540 - image.height * scale) / 2, image.width * scale, image.height * scale);
  let quality = 0.8, data = canvas.toDataURL("image/jpeg", quality);
  while (data.length > 85000 && quality > 0.3) data = canvas.toDataURL("image/jpeg", (quality -= 0.1));
  return data;
}

export default function PhotoCover({ action, locale, id, label, error }: { action: (form: FormData) => Promise<boolean>; locale: string; id: string; label: string; error: string }) {
  const [pending, start] = useTransition();
  const [failed, setFailed] = useState(false);
  function pick(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    setFailed(false);
    start(async () => {
      try {
        const form = new FormData();
        form.set("locale", locale);
        form.set("id", id);
        form.set("data", await shrink(file));
        if (!(await action(form))) setFailed(true);
      } catch {
        setFailed(true);
      }
    });
  }
  return (
    <>
      <label className="button quiet photo" aria-busy={pending}>
        {pending ? "…" : label}
        <input type="file" accept="image/*" disabled={pending} onChange={(e) => pick(e.target)} />
      </label>
      {failed && <p role="alert">{error}</p>}
    </>
  );
}
