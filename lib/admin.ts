import type { User } from "@supabase/supabase-js";

// The only account that may open the statistics page. It must be signed in through Google.
const owner = "bambookclub.app@gmail.com";
export const isOwner = (user: User) => user.email === owner && user.app_metadata?.provider === "google";
