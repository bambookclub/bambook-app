"use client";

import { useFormStatus } from "react-dom";

/** A submit button that shows the answer is on its way. */
export default function Send({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return <button className="button" disabled={pending}>{pending ? "…" : label}</button>;
}
