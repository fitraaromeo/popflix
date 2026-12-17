import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase";
import { WatchlistClient } from "@/components/WatchlistClient";
import type { WatchlistItem } from "@/lib/categories";
export const instant = false;

export default async function HomePage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const { data } = await supabaseAdmin
    .from("watchlist_items")
    .select("*")
    .eq("user_id", session.userId)
    .order("created_at", { ascending: false });

  return (
    <WatchlistClient
      username={session.username}
      initialItems={(data as WatchlistItem[]) ?? []}
    />
  );
}