"use client";

import { useEffect, useState } from "react";

type Save = (locale: string, sub: PushSubscriptionJSON) => Promise<boolean>;
type Words = { notify: string; notifyOn: string; notifyOff: string };

/** Switches phone notifications on for this device. Hidden where the browser has none. */
export default function NotifyButton({ publicKey, save, locale, w }: { publicKey: string; save: Save; locale: string; w: Words }) {
  const [state, setState] = useState<"hidden" | "off" | "on" | "blocked">("hidden");
  useEffect(() => {
    if (!publicKey || !("serviceWorker" in navigator) || !("PushManager" in window)) return;
    navigator.serviceWorker.ready
      .then((r) => r.pushManager.getSubscription())
      .then((sub) => setState(Notification.permission === "denied" ? "blocked" : sub ? "on" : "off"))
      .catch(() => {});
  }, [publicKey]);
  async function switchOn() {
    try {
      if ((await Notification.requestPermission()) !== "granted") return setState("blocked");
      const ready = await navigator.serviceWorker.ready;
      const sub = await ready.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: publicKey });
      if (await save(locale, sub.toJSON())) setState("on");
    } catch {
      setState("off");
    }
  }
  if (state === "hidden") return null;
  if (state === "off") return <p><button type="button" className="button quiet wide" onClick={switchOn}>{w.notify}</button></p>;
  return <p className="muted"><small>{state === "on" ? w.notifyOn : w.notifyOff}</small></p>;
}
