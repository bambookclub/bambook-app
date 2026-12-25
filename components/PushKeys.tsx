"use client";

import { useState } from "react";

const b64 = (bytes: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

/** For the owner, once: makes the two notification keys in this browser. They are stored nowhere. */
export default function PushKeys() {
  const [keys, setKeys] = useState<[string, string][]>([]);
  async function make() {
    const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
    const secret = await crypto.subtle.exportKey("jwk", pair.privateKey);
    setKeys([["VAPID_PUBLIC_KEY", b64(await crypto.subtle.exportKey("raw", pair.publicKey))], ["VAPID_PRIVATE_KEY", secret.d!]]);
  }
  return (
    <section className="stack">
      <h2>Уведомления на телефон</h2>
      {keys.length === 0 ? <button type="button" className="button" onClick={make}>Создать ключи</button> : keys.map(([name, value]) => (
        <label key={name}>{name}
          <input readOnly value={value} onFocus={(e) => e.target.select()} />
          <button type="button" className="button quiet" onClick={() => navigator.clipboard.writeText(value)}>Копировать</button>
        </label>
      ))}
    </section>
  );
}
