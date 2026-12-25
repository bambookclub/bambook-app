"use client";

import { useEffect, useState } from "react";

type Ask = Event & { prompt: () => Promise<unknown> };

/** Puts the app's icon on the phone. Android and Chrome ask by themselves; on an iPhone only the reader can. */
export default function InstallApp({ label, iphone }: { label: string; iphone: string }) {
  const [ask, setAsk] = useState<Ask | null>(null);
  const [apple, setApple] = useState(false);
  const [help, setHelp] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches) return;
    setApple(/iPhone|iPad/.test(navigator.userAgent));
    const keep = (e: Event) => { e.preventDefault(); setAsk(e as Ask); };
    const done = () => setAsk(null);
    window.addEventListener("beforeinstallprompt", keep);
    window.addEventListener("appinstalled", done);
    return () => { window.removeEventListener("beforeinstallprompt", keep); window.removeEventListener("appinstalled", done); };
  }, []);
  if (!ask && !apple) return null;
  return (
    <p className="install">
      <button type="button" className="button" onClick={async () => { if (!ask) return setHelp(true); await ask.prompt(); setAsk(null); }}>{label}</button>
      {help && <span role="status">{iphone}</span>}
    </p>
  );
}
