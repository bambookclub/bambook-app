"use client";

import { useParams } from "next/navigation";
import { useState } from "react";

const path = "M12 1.8l3.1 6.6 7.1.9-5.2 4.9 1.4 7.1L12 17.8l-6.4 3.5 1.4-7.1-5.2-4.9 7.1-.9z";

/** Half-star steps without aiming: a tap gives a whole star, a second tap on it takes half away. */
export default function Stars({ label, start = 0, onPick }: { label: string; start?: number; onPick?: (value: number) => void }) {
  const { locale } = useParams<{ locale: string }>();
  const [value, setValue] = useState(start);
  function pick(star: number) {
    const next = value === star ? star - 0.5 : star;
    setValue(next);
    onPick?.(next);
  }
  return (
    <span className="rate" role="group" aria-label={label}>
      <input type="hidden" name="rating" value={value || ""} />
      <output>{value ? value.toLocaleString(locale) : "\u00a0"}</output>
      <span>
        {[1, 2, 3, 4, 5].map((star) => (
          <button key={star} type="button" onClick={() => pick(star)} aria-label={`${label}: ${star}`} aria-pressed={value >= star - 0.5}
            className={value >= star ? "full" : value >= star - 0.5 ? "half" : ""}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path className="line" d={path} />
              <path className="fill" d={path} />
            </svg>
          </button>
        ))}
      </span>
    </span>
  );
}
