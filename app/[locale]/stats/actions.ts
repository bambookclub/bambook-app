"use server";

import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import { isOwner } from "@/lib/admin";
import { tellFixed } from "@/lib/alarm";
import { requireUser } from "@/lib/session";

/** The owner's "fixed" button: a server action can be called by anyone, so it checks again who asks. */
export async function sayFixed(form: FormData) {
  const { user, locale } = await requireUser(String(form.get("locale")), true);
  if (!isOwner(user)) notFound();
  await tellFixed();
  revalidatePath(`/${locale}/stats`);
}
