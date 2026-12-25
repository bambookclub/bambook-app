"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Looks for new messages every few seconds while the page is on screen. */
export default function Refresh({ seconds }: { seconds: number }) {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => document.visibilityState === "visible" && router.refresh(), seconds * 1000);
    return () => clearInterval(timer);
  }, [router, seconds]);
  return null;
}
