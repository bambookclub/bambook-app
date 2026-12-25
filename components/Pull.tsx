"use client";

import { useEffect, useRef, useState } from "react";

const NEEDED = 80;

/** Pull down at the top and let go to reload: an app on the home screen has no such gesture of its own. */
export default function Pull() {
  const [shown, setShown] = useState(0);
  const pulled = useRef(0);

  useEffect(() => {
    // In a browser tab the browser already does this.
    const installed = matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone;
    if (!installed) return;
    document.documentElement.style.overscrollBehaviorY = "contain";
    let from: { x: number; y: number } | null = null;
    const set = (v: number) => { pulled.current = v; setShown(v); };
    const start = (e: TouchEvent) => {
      const busy = (e.target as Element).closest("input, textarea, select, dialog, [role=dialog]");
      from = !busy && e.touches.length === 1 && window.scrollY <= 0 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
    };
    const move = (e: TouchEvent) => {
      if (!from) return;
      const dx = e.touches[0].clientX - from.x, dy = e.touches[0].clientY - from.y;
      if (dy <= 0 || Math.abs(dx) > dy || window.scrollY > 0) return set(0);
      set(Math.min(dy / 2, NEEDED + 20));
    };
    const end = () => {
      from = null;
      if (pulled.current >= NEEDED) location.reload();
      else set(0);
    };
    const cancel = () => { from = null; set(0); };
    addEventListener("touchstart", start, { passive: true });
    addEventListener("touchmove", move, { passive: true });
    addEventListener("touchend", end);
    addEventListener("touchcancel", cancel);
    return () => {
      removeEventListener("touchstart", start);
      removeEventListener("touchmove", move);
      removeEventListener("touchend", end);
      removeEventListener("touchcancel", cancel);
    };
  }, []);

  if (!shown) return null;
  return (
    <div className="pull" aria-hidden="true" style={{ transform: `translate(-50%, ${shown}px) rotate(${shown * 3}deg)`, opacity: Math.min(1, shown / NEEDED) }}>
      ↻
    </div>
  );
}
