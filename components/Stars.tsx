"use client";

import { useParams } from "next/navigation";
import { useState } from "react";

const path = "M12 1.8l3.1 6.6 7.1.9-5.2 4.9 1.4 7.1L12 17.8l-6.4 3.5 1.4-7.1-5.2-4.9 7.1-.9z";

/** A tap on a star offers its two values, whole and half: star 3 gives "3" and "3,5". */
export default function Stars({ label, start = 0, onPick }: { label: string; start?: number; onPick?: (value: number) => void }) {
  const { locale } = useParams<{ locale: string }>();
  const [value, setValue] = useState(start);
  const [star, setStar] = useState(0);
  function pick(next: number) {
    setValue(next);
    onPick?.(next);
  }
  // Five has nothing above it, so its pair is 4,5 and 5; the first star also offers the lowest mark.
  const choices = star === 5 ? [4.5, 5] : star === 1 ? [0.5, 1, 1.5] : [star, star + 0.5];
  return (
    <span className="rate" role="group" aria-label={label}>
      <input type="hidden" name="rating" value={value || ""} />
      <output>{value ? value.toLocaleString(locale) : "\u00a0"}</output>
      <span>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" onClick={() => { setStar(n); pick(n); }} aria-label={`${label}: ${n}`} aria-pressed={value >= n - 0.5}
            className={value >= n ? "full" : value >= n - 0.5 ? "half" : ""}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path className="line" d={path} />
              <path className="fill" d={path} />
            </svg>
          </button>
        ))}
      </span>
      {star > 0 && (
        <span className="pair">
          {choices.map((n) => (
            <button key={n} type="button" aria-pressed={value === n} onClick={() => pick(value === n ? 0 : n)}>{n.toLocaleString(locale)}</button>
          ))}
        </span>
      )}
    </span>
  );
}
