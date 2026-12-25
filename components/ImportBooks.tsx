"use client";

import { useState } from "react";
import { readBooks, type Imported } from "@/lib/csv";

type Words = { importTitle: string; importHint: string; file: string; found: string; add: string; unread: string };

export default function ImportBooks({ action, locale, w }: { action: (form: FormData) => void; locale: string; w: Words }) {
  const [books, setBooks] = useState<Imported[] | null>();
  return (
    <details className="edit">
      <summary>{w.importTitle}</summary>
      <p className="muted">{w.importHint}</p>
      <label className="button quiet photo">
        {w.file}
        <input type="file" accept=".csv,.tsv,.txt,text/csv" onChange={async (e) => {
          const file = e.target.files?.[0];
          if (file) setBooks(file.size > 2_000_000 ? null : readBooks(await file.text()));
        }} />
      </label>
      {(books === null || books?.length === 0) && <p role="alert">{w.unread}</p>}
      {books && books.length > 0 && (
        <form action={action}>
          <p>{w.found.replace("{n}", String(books.length))}</p>
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="books" value={JSON.stringify(books.slice(0, 1000))} />
          <button className="button">{w.add}</button>
        </form>
      )}
    </details>
  );
}
