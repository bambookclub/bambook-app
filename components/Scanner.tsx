"use client";

import { useEffect, useRef, useState } from "react";
import { toIsbn } from "@/lib/isbn";

type Props = { path: string; button: string; hint: string; stop: string; noCamera: string };

/** Reads the book barcode with the camera, on the device, and opens the search for that number. */
export default function Scanner({ path, button, hint, stop, noCamera }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!open) return;
    let closed = false;
    let controls: { stop: () => void } | undefined;
    (async () => {
      try {
        // Loaded only when the camera is opened, so the page itself stays light.
        const { BrowserMultiFormatOneDReader } = await import("@zxing/browser");
        if (closed || !video.current) return;
        const started = await new BrowserMultiFormatOneDReader().decodeFromConstraints(
          { video: { facingMode: "environment" } },
          video.current,
          (result) => {
            const isbn = result && toIsbn(result.getText());
            if (!isbn || closed) return;
            closed = true;
            controls?.stop();
            window.location.assign(`${path}?q=${isbn}`);
          },
        );
        controls = started;
        if (closed) started.stop();
      } catch {
        if (!closed) {
          setFailed(true);
          setOpen(false);
        }
      }
    })();
    return () => {
      closed = true;
      controls?.stop();
    };
  }, [open, path]);

  return (
    <div className="scanner stack">
      <button type="button" className="button quiet" onClick={() => { setFailed(false); setOpen(!open); }}>
        {open ? stop : button}
      </button>
      {failed && <p role="alert">{noCamera}</p>}
      {open && (
        <>
          <p className="muted">{hint}</p>
          <video ref={video} muted playsInline autoPlay />
        </>
      )}
    </div>
  );
}
