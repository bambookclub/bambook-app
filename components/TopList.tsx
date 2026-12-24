"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { saveOrder } from "@/app/[locale]/books/top/actions";

type Item = { id: string; title: string; author: string; rating: number; spine: string };

/** The best books with two arrows each: a tap swaps a book with its neighbour and saves the order. */
export default function TopList({ locale, books, up, down, failed }: { locale: string; books: Item[]; up: string; down: string; failed: string }) {
  const [list, setList] = useState(books);
  const [error, setError] = useState(false);
  const queue = useRef(Promise.resolve()); // quick taps are saved one after another, the last one wins

  function move(from: number, to: number) {
    const next = [...list];
    [next[from], next[to]] = [next[to], next[from]];
    setList(next);
    queue.current = queue.current.then(async () => setError(!(await saveOrder(locale, next.map((b) => b.id)).catch(() => false))));
  }

  return (
    <>
      {error && <p role="alert">{failed}</p>}
      <ol className="cards top order">
        {list.map((b, i) => (
          <li key={b.id} className="book" style={{ "--spine": b.spine } as React.CSSProperties}>
            <b className="place">{i + 1}</b>
            <div>
              <Link href={`/${locale}/books/${b.id}`}>{b.title}</Link>
              {b.author && <p>{b.author}</p>}
              <p><span className="stars">★ {b.rating}</span></p>
            </div>
            {list.length > 1 && (
              <span className="arrows">
                <button type="button" aria-label={`${up}: ${b.title}`} disabled={i === 0} onClick={() => move(i, i - 1)}>▲</button>
                <button type="button" aria-label={`${down}: ${b.title}`} disabled={i === list.length - 1} onClick={() => move(i, i + 1)}>▼</button>
              </span>
            )}
          </li>
        ))}
      </ol>
    </>
  );
}
