"use client";

import { useEffect, useRef, useState } from "react";
import { toIsbn } from "@/lib/isbn";

type Props = { path: string; button: string; hint: string; slow: string; stop: string; noCamera: string; to?: string };
type Detector = { detect: (source: HTMLVideoElement) => Promise<{ rawValue: string }[]> };
type DetectorClass = { new (options: { formats: string[] }): Detector; getSupportedFormats: () => Promise<string[]> };

/** The phone's own barcode reader, where the browser offers one (Android). It reads far better. */
async function ownReader() {
  const Own = (window as unknown as { BarcodeDetector?: DetectorClass }).BarcodeDetector;
  if (!Own || !(await Own.getSupportedFormats().catch(() => [] as string[])).includes("ean_13")) return null;
  return new Own({ formats: ["ean_13"] });
}

/** Our own reader for everywhere else, served from this site and loaded only when the camera opens. */
async function ourReader() {
  const { prepareZXingModule, readBarcodes } = await import("zxing-wasm/reader");
  await prepareZXingModule({ overrides: { locateFile: (file: string) => `/${file}` }, fireImmediately: true });
  const canvas = document.createElement("canvas");
  return async (video: HTMLVideoElement) => {
    const { videoWidth: width, videoHeight: height } = video;
    if (!width) return [];
    Object.assign(canvas, { width, height });
    const picture = canvas.getContext("2d", { willReadFrequently: true })!;
    picture.drawImage(video, 0, 0);
    const found = await readBarcodes(picture.getImageData(0, 0, width, height), { formats: ["EAN13"], tryHarder: true });
    return found.map((f) => f.text);
  };
}

/** Reads the book barcode with the camera, on the device, and opens the search for that number. */
export default function Scanner({ path, button, hint, slow, stop, noCamera, to = "" }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [late, setLate] = useState(false);

  useEffect(() => {
    if (!open) return;
    let closed = false;
    let stream: MediaStream | undefined;
    let next: number | undefined;
    const patience = window.setTimeout(() => setLate(true), 8000);
    (async () => {
      try {
        // A sharp picture is what lets the code be read from further away; the default is very coarse.
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1920 }, height: { ideal: 1080 } } });
        const view = video.current;
        if (closed || !view) return stream.getTracks().forEach((t) => t.stop());
        view.srcObject = stream;
        await view.play().catch(() => {});
        // Where the camera allows it: keep refocusing, and look at twice the size, so the book can be held
        // far enough for the lens to focus. Asked one at a time, so one refusal does not lose the other.
        const track = stream.getVideoTracks()[0];
        const can = track.getCapabilities?.() as { zoom?: { min: number; max: number } } | undefined;
        const set = (wish: object) => track.applyConstraints({ advanced: [wish as MediaTrackConstraintSet] }).catch(() => {});
        await set({ focusMode: "continuous" });
        if (can?.zoom) await set({ zoom: Math.max(can.zoom.min, Math.min(2, can.zoom.max)) });

        const own = await ownReader();
        let ours: Awaited<ReturnType<typeof ourReader>> | undefined;
        let turn = 0;
        const look = async () => {
          if (closed) return;
          let codes: string[] = [];
          try {
            if (own) codes = (await own.detect(view)).map((c) => c.rawValue);
            // Ours takes over where the phone has none, and tries every third picture where the phone's finds nothing.
            if (!codes.length && (!own || ++turn % 3 === 0)) codes = await (ours ??= await ourReader())(view);
          } catch {
            // one bad picture, or the phone's reader refusing: ours gets the next one
            if (own && !ours) ours = await ourReader().catch(() => undefined);
            if (ours) codes = await ours(view).catch(() => []);
          }
          const isbn = codes.map(toIsbn).find(Boolean);
          if (closed) return;
          if (!isbn) return void (next = window.setTimeout(look, 120));
          closed = true;
          stream?.getTracks().forEach((t) => t.stop());
          window.location.assign(`${path}?q=${isbn}${to && `&to=${to}`}`);
        };
        look();
      } catch {
        if (!closed) {
          setFailed(true);
          setOpen(false);
        }
      }
    })();
    return () => {
      closed = true;
      window.clearTimeout(patience);
      window.clearTimeout(next);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [open, path, to]);

  return (
    <div className="scanner stack">
      <button type="button" className="button quiet" onClick={() => { setFailed(false); setLate(false); setOpen(!open); }}>
        {open ? stop : button}
      </button>
      {failed && <p role="alert">{noCamera}</p>}
      {open && (
        <>
          <p className="muted" aria-live="polite">{late ? slow : hint}</p>
          <video ref={video} muted playsInline autoPlay />
        </>
      )}
    </div>
  );
}
