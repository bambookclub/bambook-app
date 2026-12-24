"use client";

import { useRef, useState } from "react";

/** Shrinks the chosen picture to a 160px square in the browser, then sends the form. */
export default function PhotoPicker({ label, error }: { label: string; error: string }) {
  const hidden = useRef<HTMLInputElement>(null);
  const [failed, setFailed] = useState(false);
  async function pick(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file) return;
    try {
      const image = await createImageBitmap(file, { imageOrientation: "from-image" });
      const side = Math.min(image.width, image.height);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 160;
      // Re-drawing also drops the location and other data stored inside the photo.
      canvas.getContext("2d")!.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, 160, 160);
      hidden.current!.value = canvas.toDataURL("image/jpeg", 0.82);
      input.form!.requestSubmit();
    } catch {
      setFailed(true);
    }
  }
  return (
    <>
      <input type="hidden" name="avatar" ref={hidden} />
      <label className="button quiet pick">
        {label}
        <input type="file" accept="image/*" className="unseen" onChange={(e) => pick(e.currentTarget)} />
      </label>
      {failed && <p role="alert">{error}</p>}
    </>
  );
}
