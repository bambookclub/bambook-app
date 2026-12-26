// Stands where the Supabase client stood, with the same calls, so the pages did not have to change.
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { dataClient, type Database } from "./data";
import { currentUser, finishGoogle, signOut, startGoogle, updateMeta, type Store } from "./auth";

/** The database, only when the site is switched over to it (DB_BACKEND=d1). */
export function d1(): Database | null {
  if (process.env.DB_BACKEND !== "d1") return null;
  const db = (getCloudflareContext().env as unknown as { DB?: Database }).DB;
  // Never fall back to the old database by accident.
  if (!db) throw new Error("DB_BACKEND is d1 but there is no database binding");
  return db;
}

export async function d1Client(db: Database, store: Store) {
  const user = await currentUser(db, store);
  const failed = (e: unknown) => ({ message: String(e) });
  return {
    ...dataClient(db, user?.id ?? null, user?.app_metadata.provider === "guest"),
    auth: {
      getUser: async () => ({ data: { user }, error: null }),
      updateUser: async ({ data }: { data: Record<string, unknown> }) => {
        try {
          if (!user) throw new Error("not signed in");
          await updateMeta(db, user.id, data);
          Object.assign(user.user_metadata, data);
          return { data: { user }, error: null };
        } catch (e) {
          return { data: { user: null }, error: failed(e) };
        }
      },
      signOut: async () => {
        await signOut(db, store);
        return { error: null };
      },
      signInWithOAuth: async ({ options }: { provider: "google"; options: { redirectTo: string } }) =>
        ({ data: { url: await startGoogle(store, options.redirectTo) }, error: null }),
      /** `code` is the whole callback address here: it carries the state as well. */
      exchangeCodeForSession: async (callback: string) => {
        try {
          const url = new URL(callback);
          const signed = await finishGoogle(db, store, { code: url.searchParams.get("code") ?? "", state: url.searchParams.get("state"), redirectUri: `${url.origin}${url.pathname}` });
          return { data: { user: signed }, error: null };
        } catch (e) {
          console.error("sign-in", String(e));
          return { data: { user: null }, error: failed(e) };
        }
      },
    },
  };
}
