"use client";

import { useEffect, useRef, useState } from "react";
import { findCities } from "@/app/[locale]/profile/actions";

type City = { name: string; region: string };

/** Suggests cities of the chosen country. Free text stays allowed: the list is only a help. */
export default function CityPicker({ label, locale, country, initial }: { label: string; locale: string; country: string; initial: string }) {
  const [text, setText] = useState(initial);
  const [open, setOpen] = useState(false);
  const [cities, setCities] = useState<City[]>([]);
  const leaving = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    setCities([]);
    if (!open || !country || text.trim().length < 2) return;
    let current = true;
    // Wait for a pause in typing before asking.
    const timer = setTimeout(async () => {
      const found = await findCities(locale, country, text).catch(() => []);
      if (current) setCities(found);
    }, 300);
    return () => { current = false; clearTimeout(timer); };
  }, [open, text, country, locale]);

  return (
    <div className="picker">
      <label>{label}
        <input name="city" maxLength={60} autoComplete="off" value={text}
          onChange={(e) => { setText(e.target.value); setOpen(true); }}
          onFocus={() => clearTimeout(leaving.current)}
          // An iPhone leaves the field before the tap on a city arrives: the list waits for it.
          onBlur={() => { leaving.current = setTimeout(() => setOpen(false), 300); }} />
      </label>
      {open && cities.length > 0 && (
        <ul>
          {cities.map((c) => (
            <li key={`${c.name}|${c.region}`} onMouseDown={(e) => e.preventDefault()} onClick={() => { setText(c.name); setOpen(false); }}>
              {c.name} <small className="muted">{c.region}</small>
            </li>
          ))}
          <li className="source"><small className="muted">GeoNames · Open-Meteo</small></li>
        </ul>
      )}
    </div>
  );
}
