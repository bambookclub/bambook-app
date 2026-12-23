"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";

export async function deleteAccount(form: FormData) {
  const { supabase, locale } = await requireUser(String(form.get("locale")));
  if (form.get("confirm") !== "yes") redirect(`/${locale}/account`);
  const { error } = await supabase.rpc("delete_my_account");
  if (error) redirect(`/${locale}/account?error=1`);
  await supabase.auth.signOut({ scope: "local" });
  redirect(`/${locale}`);
}
