"use client";
import { useRouter } from "next/navigation";

export default function LangSelect({ current, options }: { current: string; options: { code: string; name: string }[] }) {
  const router = useRouter();
  return (
    <select className="lang" aria-label="Language" value={current} onChange={(e) => router.push(`/${e.target.value}`)}>
      {options.map((o) => <option key={o.code} value={o.code} lang={o.code}>{o.name}</option>)}
    </select>
  );
}
