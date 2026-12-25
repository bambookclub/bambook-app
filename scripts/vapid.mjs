// Prints a new pair of notification keys as JSON, for piping straight into `wrangler secret bulk`.
// Never run it where the output is shown or logged.
const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
const jwk = await crypto.subtle.exportKey("jwk", pair.privateKey);
const raw = await crypto.subtle.exportKey("raw", pair.publicKey);
process.stdout.write(JSON.stringify({ VAPID_PUBLIC_KEY: Buffer.from(raw).toString("base64url"), VAPID_PRIVATE_KEY: jwk.d }));
