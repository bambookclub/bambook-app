"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";

export async function sendFeedback(form: FormData) {
  const { supabase, locale } = await requireUser(String(form.get("locale") ?? "").slice(0, 2));
  const body = String(form.get("body") ?? "").trim().slice(0, 2000);
  if (!body) redirect(`/${locale}/feedback`);
  const { error } = await supabase.from("feedback").insert({ body, locale });
  redirect(`/${locale}/feedback?${error ? "error=1" : "sent=1"}`);
}
