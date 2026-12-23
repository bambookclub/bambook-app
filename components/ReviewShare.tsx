"use client";

import { useState } from "react";
import ShareButton from "./ShareButton";

type Props = { path: string; title: string; label: string; textLabel: string; copied: string };

/** The review is sent through the phone's share sheet; it is not stored and not put into the link. */
export default function ReviewShare({ path, title, label, textLabel, copied }: Props) {
  const [text, setText] = useState("");
  return (
    <details>
      <summary>{label}</summary>
      <div className="stack">
        <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} rows={4} placeholder={textLabel} aria-label={textLabel} />
        <ShareButton path={path} title={title} text={text.trim()} label={label} copied={copied} />
      </div>
    </details>
  );
}
