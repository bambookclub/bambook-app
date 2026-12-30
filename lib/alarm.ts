import webpush from "web-push";
import { owners } from "@/lib/admin";
import { d1 } from "@/lib/d1/client";
import { ownerDevices } from "@/lib/d1/data";

/** Tells the owner's phone that a page broke. At most once an hour, and nothing about the reader or the fault. */
export async function alarm() {
  try {
    const publicKey = process.env.VAPID_PUBLIC_KEY, privateKey = process.env.VAPID_PRIVATE_KEY, db = d1();
    if (!publicKey || !privateKey || !db) return;
    const store = (globalThis.caches as (CacheStorage & { default?: Cache }) | undefined)?.default;
    const told = "https://bambookclub.com/__alarm";
    if (await store?.match(told)) return;
    const devices = await ownerDevices(db, owners());
    if (!devices.length) return;
    await store?.put(told, new Response("1", { headers: { "Cache-Control": "max-age=3600" } }));
    const vapidDetails = { subject: "mailto:bambookclub.app@gmail.com", publicKey, privateKey };
    const body = JSON.stringify({ body: "У читателя сломалась страница. Напишите Claude: проверь ошибки.", url: "/ru/stats" });
    await Promise.allSettled(devices.map((d) => webpush.sendNotification({ endpoint: d.endpoint, keys: { p256dh: d.p256dh, auth: d.auth } }, body, { vapidDetails, TTL: 86400 })));
  } catch (error) {
    console.error("alarm", String(error));
  }
}
