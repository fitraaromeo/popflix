"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase";
import type { WatchStatus } from "@/lib/categories";

function parseStatus(raw: FormDataEntryValue | null): WatchStatus {
  return raw === "watched" ? "watched" : "watchlist";
}

function parseYear(raw: FormDataEntryValue | null): number | null {
  const str = String(raw ?? "").trim();
  if (!str) return null;
  const parsed = Number.parseInt(str, 10);
  if (Number.isNaN(parsed) || parsed < 1888 || parsed > 2100) return null;
  return parsed;
}

export async function addWatchlistAction(formData: FormData) {
  const session = await getSession();
  if (!session) return { error: "Session expired. Please sign in again." };

  const title = String(formData.get("title") ?? "").trim();
  const category = String(formData.get("category") ?? "Western Movie").trim();
  const status = parseStatus(formData.get("status"));
  const releaseYear = parseYear(formData.get("release_year"));
  const notes = String(formData.get("notes") ?? "").trim();

  if (!title) return { error: "Title is required." };

  const { error } = await supabaseAdmin.from("watchlist_items").insert({
    user_id: session.userId,
    title,
    category,
    status,
    release_year: releaseYear,
    notes,
  });

  if (error) return { error: "Failed to add item. Please try again." };

  revalidatePath("/");
  return { success: true };
}

export async function updateWatchlistAction(formData: FormData) {
  const session = await getSession();
  if (!session) return { error: "Session expired. Please sign in again." };

  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const category = String(formData.get("category") ?? "Western Movie").trim();
  const status = parseStatus(formData.get("status"));
  const releaseYear = parseYear(formData.get("release_year"));
  const notes = String(formData.get("notes") ?? "").trim();

  if (!id || !title) return { error: "Invalid data." };

  const { error } = await supabaseAdmin
    .from("watchlist_items")
    .update({
      title,
      category,
      status,
      release_year: releaseYear,
      notes,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", session.userId);

  if (error) return { error: "Failed to update item." };

  revalidatePath("/");
  return { success: true };
}

export async function toggleStatusAction(id: string, nextStatus: WatchStatus) {
  const session = await getSession();
  if (!session) return { error: "Session expired. Please sign in again." };

  const { error } = await supabaseAdmin
    .from("watchlist_items")
    .update({
      status: nextStatus,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", session.userId);

  if (error) return { error: "Failed to update status." };

  revalidatePath("/");
  return { success: true };
}

export async function deleteWatchlistAction(id: string) {
  const session = await getSession();
  if (!session) return { error: "Session expired. Please sign in again." };

  const { error } = await supabaseAdmin
    .from("watchlist_items")
    .delete()
    .eq("id", id)
    .eq("user_id", session.userId);

  if (error) return { error: "Failed to delete item." };

  revalidatePath("/");
  return { success: true };
}
