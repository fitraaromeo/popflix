"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase";
import { createSession, deleteSession } from "@/lib/session";

export type AuthState = {
  error?: string;
};

const USERNAME_REGEX = /^[a-z0-9_]{3,20}$/;

export async function registerAction(
  _prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const rawUsername = String(formData.get("username") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!USERNAME_REGEX.test(rawUsername)) {
    return {
      error: "Username harus 3–20 karakter (hanya huruf kecil, angka, atau underscore _).",
    };
  }

  if (password.length < 6) {
    return { error: "Password minimal 6 karakter." };
  }

  const { data: existing } = await supabaseAdmin
    .from("users")
    .select("id")
    .eq("username", rawUsername)
    .maybeSingle();

  if (existing) {
    return { error: "Username sudah dipakai, coba yang lain." };
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const { data: newUser, error } = await supabaseAdmin
    .from("users")
    .insert({ username: rawUsername, password_hash: passwordHash })
    .select("id, username")
    .single();

  if (error || !newUser) {
    console.error("REGISTER ERROR:", error);
    return { error: `Gagal membuat akun: ${error?.message ?? "Unknown error"}` };
  }

  await createSession({ userId: newUser.id, username: newUser.username });
  redirect("/");
}

export async function loginAction(
  _prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const rawUsername = String(formData.get("username") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!rawUsername || !password) {
    return { error: "Username dan password wajib diisi." };
  }

  const { data: user } = await supabaseAdmin
    .from("users")
    .select("id, username, password_hash")
    .eq("username", rawUsername)
    .maybeSingle();

  if (!user) {
    return { error: "Username atau password salah." };
  }

  const isValid = await bcrypt.compare(password, user.password_hash);
  if (!isValid) {
    return { error: "Username atau password salah." };
  }

  await createSession({ userId: user.id, username: user.username });
  redirect("/");
}

export async function logoutAction() {
  await deleteSession();
  redirect("/login");
}