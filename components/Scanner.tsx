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
        const [{ BrowserMultiFormatOneDReader }, { BarcodeFormat, DecodeHintType }] = await Promise.all([import("@zxing/browser"), import("@zxing/library")]);
        if (closed || !video.current) return;
        // Books carry EAN-13, so nothing else is looked for. Do not add TRY_HARDER: with a camera the
        // library then stops at the first picture that has no code in it.
        const hints = new Map<number, unknown>([[DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_13]]]);
        const reader = new BrowserMultiFormatOneDReader(hints, { delayBetweenScanAttempts: 120 });
        const started = await reader.decodeFromConstraints(
          // A sharp picture is what lets the code be read from further away; the default is very coarse.
          { video: { facingMode: "environment", width: { ideal: 1920 }, height: { ideal: 1080 } } },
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
        // Where the camera allows it: keep refocusing, and look at twice the size, so the book can be held
        // far enough for the lens to focus. Asked one at a time, so one refusal does not lose the other.
        const track = (video.current?.srcObject as MediaStream | null)?.getVideoTracks()[0];
        const can = track?.getCapabilities?.() as { zoom?: { min: number; max: number } } | undefined;
        const set = (wish: object) => track?.applyConstraints({ advanced: [wish as MediaTrackConstraintSet] }).catch(() => {});
        await set({ focusMode: "continuous" });
        if (can?.zoom) await set({ zoom: Math.max(can.zoom.min, Math.min(2, can.zoom.max)) });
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
