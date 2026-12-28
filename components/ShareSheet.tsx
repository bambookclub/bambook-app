"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import ShareButton from "./ShareButton";
import StoryShare, { type StoryData } from "./StoryShare";

type Words = { share: string; close: string; friends: string; message: string; invite: string; outside: string; copied: string };
type Props = { locale: string; book: string; title: string; path: string; friends: [string, string][]; story?: StoryData; note: string; words: Words; send: (form: FormData) => void };

/** One "share" button: to a friend inside the app (one tap on the name), or out through the phone's own menu. */
export default function ShareSheet({ locale, book, title, path, friends, story, note, words: w, send }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState("");
  // Sent outside the app, the link says what it is; the reader's own words go first.
  const outgoing = [text.trim(), note].filter(Boolean).join("\n");
  return (
    <>
      <button type="button" className="button quiet wide" onClick={() => dialog.current?.showModal()}>{w.share}</button>
      <dialog ref={dialog} className="sheet send">
        <button type="button" className="x" aria-label={w.close} onClick={() => dialog.current?.close()}>✕</button>
        <strong>{title}</strong>
        <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} rows={2} placeholder={w.message} aria-label={w.message} />
        {friends.length > 0 ? (
          <form action={send} className="stack" onSubmit={() => dialog.current?.close()}>
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="book" value={book} />
            <input type="hidden" name="message" value={text} />
            <p className="muted">{w.friends}</p>
            {friends.map(([id, name]) => <button key={id} className="button" name="other" value={id}>{name}</button>)}
          </form>
        ) : (
          <Link className="button wide" href={`/${locale}/friends`}>{w.invite}</Link>
        )}
        {story
          ? <StoryShare {...story} label={w.outside} copied={w.copied} text={outgoing} />
          : <ShareButton path={path} title={title} text={outgoing} label={w.outside} copied={w.copied} />}
      </dialog>
    </>
  );
}
