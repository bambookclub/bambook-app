"use server";

import { redirect } from "next/navigation";
import { deleteWord } from "@/lib/account";
import { requireUser } from "@/lib/session";

export async function deleteAccount(form: FormData) {
  const { supabase, locale } = await requireUser(String(form.get("locale")), true);
  const typed = String(form.get("word") ?? "").trim().toLocaleUpperCase(locale);
  if (form.get("confirm") !== "yes" || typed !== deleteWord[locale].word) redirect(`/${locale}/account?wrong=1`);
  const { error } = await supabase.rpc("delete_my_account");
  if (error) redirect(`/${locale}/account?error=1`);
  await supabase.auth.signOut({ scope: "local" });
  redirect(`/${locale}`);
}
