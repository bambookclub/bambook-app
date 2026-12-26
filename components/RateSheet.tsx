"use client";

import { useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import Cover from "./Cover";
import Stars from "./Stars";

type Props = { open: string; title: string; author?: string; cover?: string; hint: string; done: string; skip: string; close: string; star: string; status?: string; heading?: string };

/** A button inside a form that raises the rating window; "done" sends the form with the rating. */
export default function RateSheet({ open, title, author, cover, hint, done, skip, close, star, status, heading }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [rating, setRating] = useState(0);
  const { pending } = useFormStatus();
  return (
    <>
      <button type="button" className="button" onClick={() => dialog.current?.showModal()}>{open}</button>
      <dialog ref={dialog} className="sheet">
        <button type="button" className="x" aria-label={close} onClick={() => dialog.current?.close()}>✕</button>
        <Cover title={title} author={author} src={cover} />
        <strong>{heading ?? title}</strong>
        <Stars label={star} onPick={setRating} />
        <p className="muted">{hint}</p>
        <button className="button" name={status && "status"} value={status} disabled={pending}>{rating ? done : skip}</button>
      </dialog>
    </>
  );
}
