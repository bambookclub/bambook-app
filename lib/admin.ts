import type { User } from "@supabase/supabase-js";

// Who may open the statistics page, signed in through Google: the app's own address, and the addresses
// in OWNER_EMAILS (comma separated; set in Cloudflare so a personal address stays out of this public code).
const app = "bambookclub.app@gmail.com";
export const owners = () => [app, ...(process.env.OWNER_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean)];
export const isOwner = (user: User) =>
  user.app_metadata?.provider === "google" &&
  owners().includes(user.email?.toLowerCase() ?? "-");
