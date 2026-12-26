"use client";

import { useRef, useState } from "react";
import CityPicker from "./CityPicker";

type Country = { code: string; label: string; english: string };

const plain = (value: string) => value.toLocaleLowerCase().replaceAll("ё", "е").normalize("NFD").replace(/\p{Diacritic}/gu, "").trim();

/** Type the first letters and pick the country; only a picked country is sent with the form. */
export default function CountryPicker({ label, list, initial, city }: { label: string; list: Country[]; initial: string; city: { label: string; locale: string; initial: string } }) {
  const [code, setCode] = useState(initial);
  const [text, setText] = useState(list.find((c) => c.code === initial)?.label ?? "");
  const [open, setOpen] = useState(false);
  const typed = plain(text);
  const leaving = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Once a country is picked, focusing the field again offers the whole list.
  const matches = code || !typed ? list : list.filter((c) => [c.label, c.english].some((n) => ` ${plain(n)}`.includes(` ${typed}`)));

  const pick = (c: Country, input?: HTMLInputElement | null) => {
    setCode(c.code);
    setText(c.label);
    setOpen(false);
    input?.setCustomValidity("");
  };

  return (
    <>
    <div className="picker">
      <label>{label}
        <input
          value={text}
          required
          autoComplete="off"
          role="combobox"
          aria-expanded={open}
          aria-controls="countries"
          ref={(el) => el?.setCustomValidity(code ? "" : label)}
          onFocus={(e) => { clearTimeout(leaving.current); setOpen(true); e.target.select(); }}
          // Leaving the field with one country left ("Pol") picks it: nobody has to finish the word.
          onBlur={(e) => {
            if (!code && typed && matches.length === 1) return pick(matches[0], e.currentTarget);
            // An iPhone leaves the field before the tap on a country arrives: the list waits for it.
            leaving.current = setTimeout(() => setOpen(false), 300);
          }}
          onChange={(e) => {
            const exact = list.find((c) => plain(c.label) === plain(e.target.value));
            setText(e.target.value);
            setCode(exact?.code ?? "");
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && open && matches[0]) { e.preventDefault(); pick(code ? list.find((c) => c.code === code)! : matches[0], e.currentTarget); }
          }}
        />
      </label>
      <input type="hidden" name="country" value={code} />
      {open && matches.length > 0 && (
        <ul id="countries" role="listbox">
          {matches.map((c) => (
            // Keeps the keyboard and the field where they are while a country is tapped.
            <li key={c.code} role="option" aria-selected={c.code === code} onMouseDown={(e) => e.preventDefault()} onClick={(e) => { const input = e.currentTarget.closest(".picker")!.querySelector("input")!; pick(c, input); input.blur(); }}>{c.label}</li>
          ))}
        </ul>
      )}
    </div>
    {/* a new country starts with an empty city */}
    <CityPicker key={code} {...city} country={code} initial={code === initial ? city.initial : ""} />
    </>
  );
}
