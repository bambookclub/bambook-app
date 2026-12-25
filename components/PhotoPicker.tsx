"use client";

import { useRef, useState } from "react";

type Props = { label: string; removeLabel: string; error: string; hasPhoto: boolean };

const camera = (
  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" />
  </svg>
);

/**
 * A camera badge on the avatar. Without a photo it opens the file chooser at once;
 * with one it offers to choose another or remove it.
 * The chosen picture is shrunk to a 160px square in the browser, then the form is sent.
 */
export default function PhotoPicker({ label, removeLabel, error, hasPhoto }: Props) {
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
  const file = <input type="file" accept="image/*" className="unseen" onChange={(e) => pick(e.currentTarget)} />;
  return (
    <>
      <input type="hidden" name="avatar" ref={hidden} />
      {hasPhoto ? (
        <details className="badge-menu">
          <summary className="badge" aria-label={label}>{camera}</summary>
          <div>
            <label>{label}{file}</label>
            <button name="remove" value="yes">{removeLabel}</button>
          </div>
        </details>
      ) : (
        <label className="badge" aria-label={label}>{camera}{file}</label>
      )}
      {failed && <p role="alert">{error}</p>}
    </>
  );
}
