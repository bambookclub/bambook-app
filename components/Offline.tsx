"use client";

import { useEffect } from "react";

export default function Offline() {
  useEffect(() => {
    navigator.serviceWorker?.register("/sw.js").catch(() => {});
  }, []);
  return null;
}
