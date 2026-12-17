"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase";

export async function addWatchlistAction(formData: FormData) {
  const session = await getSession();
  if (!session) return { error: "Sesi habis, silakan login ulang." };

  const title = String(formData.get("title") ?? "").trim();
  const category = String(formData.get("category") ?? "Film Barat").trim();
  const notes = String(formData.get("notes") ?? "").trim();

  if (!title) return { error: "Judul wajib diisi." };

  const { error } = await supabaseAdmin.from("watchlist_items").insert({
    user_id: session.userId,
    title,
    category,
    notes,
  });

  if (error) return { error: "Gagal menambahkan ke Watchlist." };

  revalidatePath("/");
  return { success: true };
}

export async function updateWatchlistAction(formData: FormData) {
  const session = await getSession();
  if (!session) return { error: "Sesi habis, silakan login ulang." };

  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const category = String(formData.get("category") ?? "Film Barat").trim();
  const notes = String(formData.get("notes") ?? "").trim();

  if (!id || !title) return { error: "Data tidak valid." };

  const { error } = await supabaseAdmin
    .from("watchlist_items")
    .update({
      title,
      category,
      notes,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", session.userId);

  if (error) return { error: "Gagal memperbarui data." };

  revalidatePath("/");
  return { success: true };
}

export async function deleteWatchlistAction(id: string) {
  const session = await getSession();
  if (!session) return { error: "Sesi habis, silakan login ulang." };

  const { error } = await supabaseAdmin
    .from("watchlist_items")
    .delete()
    .eq("id", id)
    .eq("user_id", session.userId);

  if (error) return { error: "Gagal menghapus data." };

  revalidatePath("/");
  return { success: true };
}