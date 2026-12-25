"use client";

import { useState, useTransition } from "react";
import { shrink } from "@/lib/shrink";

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
