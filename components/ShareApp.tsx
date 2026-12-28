"use client";

import { useRef, useState } from "react";
import { myLink } from "@/app/[locale]/my-link";
import { inviteText } from "@/lib/invite";

/** The icon at the top of every page: a QR code for someone nearby, and a link to send. */
export default function ShareApp({ label, copied }: { label: string; copied: string }) {
  const [done, setDone] = useState(false);
  const [url, setUrl] = useState("");
  const [text, setText] = useState("");
  const box = useRef<HTMLDialogElement>(null);
  const code = useRef<HTMLDivElement>(null);

  // The address is read when the button is pressed, so the code follows the app to a new domain.
  async function open() {
    // A signed-in reader shares their own invitation link; anyone else the plain address.
    const locale = window.location.pathname.split("/")[1];
    const own = await myLink(locale).catch(() => null);
    const here = window.location.origin + (own ?? "");
    setUrl(here);
    setText(inviteText(locale, own?.includes("/friend/") ? "friend" : "app"));
    box.current?.showModal();
    const [{ BrowserQRCodeSvgWriter }, { EncodeHintType }] = await Promise.all([import("@zxing/browser"), import("@zxing/library")]);
    const svg = new BrowserQRCodeSvgWriter().write(here, 320, 320, new Map([[EncodeHintType.MARGIN, 3]]));
    svg.setAttribute("viewBox", "0 0 320 320");
    code.current?.replaceChildren(svg);
  }

  async function share() {
    try {
      if (navigator.share) return await navigator.share({ title: "BamBookClub", text, url });
      await navigator.clipboard.writeText(`${url}\n\n${text}`);
      setDone(true);
      setTimeout(() => setDone(false), 2500);
    } catch {
      // The reader closed the share sheet, or the browser refused the clipboard: nothing to do.
    }
  }

  return (
    <>
      <button type="button" className="share-app" onClick={open} aria-label={label} title={label}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M6 11H5v10h14V11h-1" /></svg>
      </button>
      <dialog ref={box} className="qr" onClick={(e) => e.target === box.current && box.current?.close()}>
        <div ref={code} />
        <p>{url.replace(/^https?:\/\//, "").split("/")[0]}</p>
        <button type="button" className="button" onClick={share}>{done ? copied : label}</button>
        <form method="dialog"><button className="button quiet" aria-label="close">✕</button></form>
      </dialog>
    </>
  );
}
