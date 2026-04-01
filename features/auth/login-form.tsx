"use client";

import Link from "next/link";
import { useState } from "react";

import { BrandLogo } from "@/components/brand-logo";
import { PageFrame } from "@/components/page-frame";
import { clearSession, setAuthToken, setStoredUser } from "@/lib/auth";
import { apiGet, apiPost } from "@/lib/api/client";
import type { SessionUser, TokenResponse } from "@/types/auth";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      clearSession();
      const token = await apiPost<TokenResponse>("/v1/auth/login", {
        email,
        password
      });
      setAuthToken(token.access_token);
      const user = await apiGet<SessionUser>("/v1/me");
      setStoredUser(user);
      window.location.assign("/app");
    } catch (caught) {
      clearSession();
      setError(caught instanceof Error ? caught.message : "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <PageFrame className="flex min-h-screen items-center justify-center py-16">
      <div className="w-full max-w-md rounded-[2rem] border border-graphite/10 bg-white p-8 shadow-panel">
        <BrandLogo />
        <h1 className="mt-8 text-3xl font-semibold">Welcome back</h1>
        <p className="mt-3 text-sm text-graphite/65">Sign in to continue building and testing strategies.</p>
        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <input
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-2xl border border-graphite/10 bg-canvas px-4 py-3"
            placeholder="Email"
            type="email"
            autoComplete="email"
            required
          />
          <input
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded-2xl border border-graphite/10 bg-canvas px-4 py-3"
            placeholder="Password"
            type="password"
            autoComplete="current-password"
            required
          />
          {error ? <p className="text-sm text-ember">{error}</p> : null}
          <button disabled={loading} className="w-full rounded-full bg-graphite px-5 py-3 text-sm font-semibold text-canvas disabled:cursor-not-allowed disabled:opacity-60">
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
        <div className="mt-6 flex items-center justify-between text-sm text-graphite/60">
          <Link href="/forgot-password">Forgot password?</Link>
          <Link href="/register">Create account</Link>
        </div>
      </div>
    </PageFrame>
  );
}
