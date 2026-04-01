"use client";

import Link from "next/link";
import { useState } from "react";

import { BrandLogo } from "@/components/brand-logo";
import { PageFrame } from "@/components/page-frame";
import { clearSession, setAuthToken, setStoredUser } from "@/lib/auth";
import { apiGet, apiPost } from "@/lib/api/client";
import type { SessionUser, TokenResponse } from "@/types/auth";

export function RegisterForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!accepted) {
      setError("Please accept the platform disclaimer.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      clearSession();
      const token = await apiPost<TokenResponse>("/v1/auth/register", {
        full_name: fullName || null,
        email,
        password
      });
      setAuthToken(token.access_token);
      const user = await apiGet<SessionUser>("/v1/me");
      setStoredUser(user);
      window.location.assign("/app");
    } catch (caught) {
      clearSession();
      setError(caught instanceof Error ? caught.message : "Unable to create your account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <PageFrame className="flex min-h-screen items-center justify-center py-16">
      <div className="w-full max-w-lg rounded-[2rem] border border-graphite/10 bg-white p-8 shadow-panel">
        <BrandLogo />
        <h1 className="mt-8 text-3xl font-semibold">Create your STRATIX workspace</h1>
        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <input
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            className="w-full rounded-2xl border border-graphite/10 bg-canvas px-4 py-3"
            placeholder="Full name"
            autoComplete="name"
          />
          <input
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-2xl border border-graphite/10 bg-canvas px-4 py-3"
            placeholder="Work email"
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
            autoComplete="new-password"
            minLength={8}
            required
          />
          <input
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            className="w-full rounded-2xl border border-graphite/10 bg-canvas px-4 py-3"
            placeholder="Confirm password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
          />
          <label className="flex items-start gap-3 rounded-2xl bg-canvas px-4 py-3 text-sm text-graphite/65">
            <input checked={accepted} onChange={(event) => setAccepted(event.target.checked)} type="checkbox" className="mt-1" />
            I understand that STRATIX AI is a strategy engineering tool, not financial advice.
          </label>
          {error ? <p className="text-sm text-ember">{error}</p> : null}
          <button disabled={loading} className="w-full rounded-full bg-graphite px-5 py-3 text-sm font-semibold text-canvas disabled:cursor-not-allowed disabled:opacity-60">
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>
        <p className="mt-6 text-sm text-graphite/60">Already have an account? <Link href="/login" className="font-semibold text-graphite">Sign in</Link></p>
      </div>
    </PageFrame>
  );
}
