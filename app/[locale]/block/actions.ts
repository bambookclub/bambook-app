"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { field, isId } from "@/lib/forms";
import { requireUser } from "@/lib/session";

export async function blockReader(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const other = field(form, "other", 36);
  const { error } = isId(other) ? await supabase.rpc("block_reader", { p_other: other }) : { error: true };
  if (error) redirect(`/${locale}/account?error=1`);
  revalidatePath("/", "layout");
  redirect(`/${locale}/account`);
}

export async function unblockReader(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const { error } = await supabase.rpc("unblock_reader", { p_other: field(form, "other", 36) });
  if (error) redirect(`/${locale}/account?error=1`);
  revalidatePath("/", "layout");
}
