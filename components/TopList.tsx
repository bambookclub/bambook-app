"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { saveOrder } from "@/app/[locale]/books/top/actions";

type Item = { id: string; title: string; author: string; rating: number; spine: string };

type Props = { locale: string; books: Item[]; rest: Item[]; words: { add: string; put: string; hint: string }; up: string; down: string; failed: string };

/** The best books with two arrows each: a tap swaps a book with its neighbour and saves the order. */
export default function TopList({ locale, books, rest, words, up, down, failed }: Props) {
  const [list, setList] = useState(books);
  const [out, setOut] = useState(rest);
  const [error, setError] = useState(false);
  const queue = useRef(Promise.resolve()); // quick taps are saved one after another, the last one wins

  function move(from: number, to: number) {
    const next = [...list];
    [next[from], next[to]] = [next[to], next[from]];
    keep(next);
  }

  function keep(next: Item[], chosen = false) {
    setList(next);
    queue.current = queue.current.then(async () => setError(!(await saveOrder(locale, next.map((b) => b.id), chosen).catch(() => false))));
  }

  // A full list gives up its last place to the newcomer.
  function put(book: Item) {
    const stays = list.slice(0, 9);
    setOut([...list.slice(9), ...out.filter((b) => b.id !== book.id)]);
    keep([...stays, book], true);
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
              {b.rating > 0 && <p><span className="stars">★ {b.rating}</span></p>}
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
      {out.length > 0 && (
        <details className="edit">
          <summary className="button quiet wide">{words.add}</summary>
          <p className="muted">{words.hint}</p>
          <ul className="cards out">
            {out.map((b) => (
              <li key={b.id}>
                <div><strong>{b.title}</strong>{b.author && <p>{b.author}</p>}</div>
                <button type="button" className="button quiet" onClick={() => put(b)}>{words.put}</button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
}
