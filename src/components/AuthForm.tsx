"use client";

import { useActionState } from "react";
import Link from "next/link";
import type { AuthState } from "@/app/actions/auth";

type AuthFormProps = {
  mode: "login" | "register";
  action: (prevState: AuthState, formData: FormData) => Promise<AuthState>;
};

export function AuthForm({ mode, action }: AuthFormProps) {
  const [state, formAction, isPending] = useActionState(action, {});
  const isLogin = mode === "login";

  return (
    <div className="min-h-screen bg-[#141414] text-white relative overflow-hidden flex flex-col">
      {/* Subtle Netflix Cinema Spotlight Glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 45% at 50% 0%, rgba(229, 9, 20, 0.22), transparent 70%)",
        }}
      />

      {/* Top Brand Bar */}
      <header className="relative z-10 max-w-5xl w-full mx-auto px-6 py-6">
        <div className="flex items-center gap-2.5 select-none">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/popflix-logo.png"
            alt="PopFlix"
            className="w-8 h-8 rounded-md"
          />
          <span className="text-2xl sm:text-3xl font-black tracking-wider text-[#E50914]">
            POPFLIX
          </span>
        </div>
      </header>

      {/* Centered Auth Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 pb-16">
        <div className="w-full max-w-md bg-black/75 border border-white/10 backdrop-blur-md rounded-xl p-8 sm:p-10 shadow-2xl">
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">
            {isLogin ? "Sign In" : "Create Account"}
          </h1>
          <p className="text-sm text-neutral-400 mb-7">
            {isLogin
              ? "Welcome back. Access your personal watchlist & watched library."
              : "Pick a username and password to start tracking your movies."}
          </p>

          <form action={formAction} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5 uppercase tracking-wider">
                Username
              </label>
              <input
                name="username"
                type="text"
                required
                autoComplete="username"
                placeholder="e.g. john_doe"
                className="w-full px-4 py-3 text-sm bg-[#262626] border border-white/10 rounded-md text-white placeholder-neutral-500 focus:outline-none focus:border-white focus:bg-[#2E2E2E] transition"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5 uppercase tracking-wider">
                Password
              </label>
              <input
                name="password"
                type="password"
                required
                minLength={6}
                autoComplete={isLogin ? "current-password" : "new-password"}
                placeholder="At least 6 characters"
                className="w-full px-4 py-3 text-sm bg-[#262626] border border-white/10 rounded-md text-white placeholder-neutral-500 focus:outline-none focus:border-white focus:bg-[#2E2E2E] transition"
              />
            </div>

            {state?.error && (
              <p className="text-sm text-red-300 bg-[#E50914]/15 border border-[#E50914]/40 rounded-md px-3.5 py-2.5">
                {state.error}
              </p>
            )}

            <button
              type="submit"
              disabled={isPending}
              className="w-full py-3 px-4 mt-2 bg-[#E50914] hover:bg-[#F40612] disabled:opacity-50 text-white text-sm font-bold rounded-md transition cursor-pointer"
            >
              {isPending ? "Processing..." : isLogin ? "Sign In" : "Sign Up"}
            </button>
          </form>

          <p className="text-sm text-neutral-400 mt-7">
            {isLogin ? "New to PopFlix? " : "Already have an account? "}
            <Link
              href={isLogin ? "/register" : "/login"}
              className="text-white font-semibold hover:underline"
            >
              {isLogin ? "Sign up now" : "Sign in"}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
