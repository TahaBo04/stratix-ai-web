"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

import { BrandLogo } from "@/components/brand-logo";
import { clearSession, getStoredUser, setStoredUser } from "@/lib/auth";
import { ApiError, apiGet } from "@/lib/api/client";
import type { SessionUser } from "@/types/auth";

const nav = [
  { href: "/app", label: "Overview" },
  { href: "/app/strategies/new", label: "Builder" },
  { href: "/app/history", label: "History" },
  { href: "/app/data", label: "Data" },
  { href: "/app/templates", label: "Templates" },
  { href: "/app/settings", label: "Settings" }
];

export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    const cachedUser = getStoredUser();
    if (cachedUser) {
      setUser(cachedUser);
    }

    async function loadUser() {
      try {
        const nextUser = await apiGet<SessionUser>("/v1/me");
        if (!active) {
          return;
        }
        setUser(nextUser);
        setStoredUser(nextUser);
      } catch (caught) {
        if (!active) {
          return;
        }
        if (caught instanceof ApiError && caught.status === 401) {
          clearSession();
          setUser(null);
        }
      } finally {
        if (active) {
          setHydrated(true);
        }
      }
    }

    void loadUser();

    return () => {
      active = false;
    };
  }, []);

  const isSignedIn = hydrated && Boolean(user) && user?.role !== "demo";
  const badgeLabel = !hydrated ? "Loading session" : isSignedIn ? "Signed in" : "Guest mode";
  const sessionEmail = hydrated ? user?.email ?? "demo@stratix.ai" : "session@loading";

  function handleLogout() {
    clearSession();
    setUser(null);
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-canvas text-graphite">
      <div className="grid min-h-screen lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="border-r border-line bg-[#efe7d8]/60 px-6 py-8 backdrop-blur-sm">
          <BrandLogo />
          <div className="mt-10 rounded-[1.6rem] border border-graphite/10 bg-white/80 p-4 shadow-panel">
            <p className="text-xs uppercase tracking-[0.24em] text-graphite/50">Workspace</p>
            <h2 className="mt-3 text-lg font-semibold">Strategy Lab</h2>
            <p className="mt-2 text-sm text-graphite/65">Run Simple backtests, then unlock Pro refinement on weak strategies without touching raw Python.</p>
          </div>
          <nav className="mt-10 space-y-2">
            {nav.map((item) => (
              <Link key={item.href} href={item.href} className="block rounded-2xl px-4 py-3 text-sm font-medium text-graphite/75 transition hover:bg-white hover:text-graphite">
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>
        <div className="flex min-h-screen flex-col">
          <header className="border-b border-line bg-canvas/90 px-6 py-4 backdrop-blur lg:px-10">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-graphite/45">AI strategy engineering</p>
                <h1 className="text-xl font-semibold">STRATIX AI Control Room</h1>
              </div>
              <div className="flex items-center gap-3">
                <div className="rounded-full border border-signal/20 bg-signal/10 px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-signal">Worker online</div>
                <div suppressHydrationWarning className="rounded-full border border-copper/20 bg-copper/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-copper">
                  {badgeLabel}
                </div>
                <div suppressHydrationWarning className="rounded-full border border-graphite/10 bg-white px-4 py-2 text-sm text-graphite/65">
                  {sessionEmail}
                </div>
                {isSignedIn ? (
                  <button onClick={handleLogout} className="rounded-full border border-graphite/10 bg-white px-4 py-2 text-sm text-graphite/75 transition hover:border-copper">
                    Log out
                  </button>
                ) : (
                  <Link href="/login" className="rounded-full border border-graphite/10 bg-white px-4 py-2 text-sm text-graphite/75 transition hover:border-copper">
                    Sign in
                  </Link>
                )}
              </div>
            </div>
          </header>
          <main className="flex-1">{children}</main>
        </div>
      </div>
    </div>
  );
}
