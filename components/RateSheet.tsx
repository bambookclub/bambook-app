"use client";

import { useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import Cover from "./Cover";
import Stars from "./Stars";

type Props = { open: string; title: string; author?: string; cover?: string; hint: string; done: string; close: string; star: string; status?: string; heading?: string; many?: Rated[] };

/** One of several books added together, each with its own stars. */
export type Rated = { key: number; title: string; author?: string; cover?: string; stars: number; onPick: (value: number) => void };

/** A button inside a form that raises the rating window; "done" sends the form with the rating. */
export default function RateSheet({ open, title, author, cover, hint, done, close, star, status, heading, many }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [rating, setRating] = useState(0);
  const { pending } = useFormStatus();
  // Every book needs its stars before it can be saved.
  const rated = many ? many.every((b) => b.stars) : rating > 0;
  return (
    <>
      <button type="button" className="button quiet wide" onClick={() => dialog.current?.showModal()}>{open}</button>
      <dialog ref={dialog} className="sheet">
        <button type="button" className="x" aria-label={close} onClick={() => dialog.current?.close()}>✕</button>
        {many ? (
          <>
            <strong>{heading}</strong>
            <ul className="each">
              {many.map((b) => (
                <li key={b.key}>
                  <Cover title={b.title} author={b.author} src={b.cover} />
                  <span>{b.title}</span>
                  <Stars label={`${star}: ${b.title}`} start={b.stars} onPick={b.onPick} />
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <Cover title={title} author={author} src={cover} />
            <strong>{heading ?? title}</strong>
            <Stars label={star} onPick={setRating} />
          </>
        )}
        <p className="muted">{hint}</p>
        <button className="button" name={status && "status"} value={status} disabled={!rated || pending}>{done}</button>
      </dialog>
    </>
  );
}
