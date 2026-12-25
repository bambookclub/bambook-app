import { redirect } from "next/navigation";

// The year in books now lives in the profile; old links keep working.
export default async function Year({ params }: { params: Promise<{ locale: string }> }) {
  redirect(`/${(await params).locale}/profile`);
}
