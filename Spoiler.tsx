"use client";
import { useState } from "react";

export default function Spoiler({ label, children }: { label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  if (open) return <p>{children}</p>;
  return (
    <button type="button" className="spoiler" onClick={() => setOpen(true)} aria-label={label}>
      <span aria-hidden="true">{children}</span>
      <small>{label}</small>
    </button>
  );
}
