"use server";

import { redirect } from "next/navigation";
import { allowed } from "@/lib/limit";
import { requireUser } from "@/lib/session";

export async function sendFeedback(form: FormData) {
  const { user, supabase, locale } = await requireUser(String(form.get("locale") ?? "").slice(0, 2));
  const body = String(form.get("body") ?? "").trim().slice(0, 2000);
  if (!body) redirect(`/${locale}/feedback`);
  if (!(await allowed("WRITES", user.id))) redirect(`/${locale}/feedback?error=1`);
  const { error } = await supabase.from("feedback").insert({ body, locale });
  redirect(`/${locale}/feedback?${error ? "error=1" : "sent=1"}`);
}
