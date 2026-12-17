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
      error: "Username must be 3–20 characters (lowercase letters, numbers, or _).",
    };
  }

  if (password.length < 6) {
    return { error: "Password must be at least 6 characters." };
  }

  const { data: existing } = await supabaseAdmin
    .from("users")
    .select("id")
    .eq("username", rawUsername)
    .maybeSingle();

  if (existing) {
    return { error: "Username is already taken. Please choose another." };
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const { data: newUser, error } = await supabaseAdmin
    .from("users")
    .insert({ username: rawUsername, password_hash: passwordHash })
    .select("id, username")
    .single();

  if (error || !newUser) {
    return { error: "Failed to create account. Please try again." };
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
    return { error: "Username and password are required." };
  }

  const { data: user } = await supabaseAdmin
    .from("users")
    .select("id, username, password_hash")
    .eq("username", rawUsername)
    .maybeSingle();

  if (!user) {
    return { error: "Invalid username or password." };
  }

  const isValid = await bcrypt.compare(password, user.password_hash);
  if (!isValid) {
    return { error: "Invalid username or password." };
  }

  await createSession({ userId: user.id, username: user.username });
  redirect("/");
}

export async function logoutAction() {
  await deleteSession();
  redirect("/login");
}
