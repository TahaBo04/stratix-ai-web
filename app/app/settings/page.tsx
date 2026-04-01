"use client";

import { useEffect, useState } from "react";

import { apiGet, apiPatch } from "@/lib/api/client";
import type { SessionUser } from "@/types/auth";
import type { PriceChartType, UserPreferences } from "@/types/preferences";

export default function SettingsPage() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [nextUser, nextPreferences] = await Promise.all([
          apiGet<SessionUser>("/v1/me"),
          apiGet<UserPreferences>("/v1/me/preferences"),
        ]);
        if (!cancelled) {
          setUser(nextUser);
          setPreferences(nextPreferences);
        }
      } catch {
        if (!cancelled) {
          setUser(null);
          setPreferences(null);
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleChartPreference(nextType: PriceChartType) {
    setPreferences((current) =>
      current
        ? {
            ...current,
            price_chart_type: nextType,
          }
        : current,
    );
    try {
      const updated = await apiPatch<UserPreferences>("/v1/me/preferences", {
        price_chart_type: nextType,
      });
      setPreferences(updated);
    } catch {
      // Leave the optimistic selection in place if the API is temporarily unavailable.
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <section className="rounded-[1.75rem] border border-graphite/10 bg-white p-6 shadow-panel">
        <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Profile</p>
        <div className="mt-6 space-y-4">
          <div className="rounded-2xl border border-graphite/10 bg-canvas px-4 py-3">
            <p className="text-[11px] uppercase tracking-[0.18em] text-graphite/45">Email</p>
            <p className="mt-2 text-sm font-medium text-graphite/75">
              {user?.email ?? "session@loading"}
            </p>
          </div>
          <div className="rounded-2xl border border-graphite/10 bg-canvas px-4 py-3">
            <p className="text-[11px] uppercase tracking-[0.18em] text-graphite/45">Username</p>
            <p className="mt-2 text-sm font-medium text-graphite/75">
              {user?.username ?? "loading"}
            </p>
          </div>
          <div className="rounded-2xl border border-graphite/10 bg-canvas px-4 py-3">
            <p className="text-[11px] uppercase tracking-[0.18em] text-graphite/45">Chart preference</p>
            <div className="mt-3 inline-flex rounded-full border border-graphite/10 bg-white p-1 text-xs font-semibold uppercase tracking-[0.16em] text-graphite/55">
              {(["candles", "line"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => void handleChartPreference(option)}
                  className={`rounded-full px-3 py-2 transition ${
                    preferences?.price_chart_type === option
                      ? "bg-graphite text-canvas"
                      : "text-graphite/55 hover:bg-canvas hover:text-graphite"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="rounded-[1.75rem] border border-graphite/10 bg-white p-6 shadow-panel">
        <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Defaults</p>
        <div className="mt-6 space-y-4 text-sm text-graphite/70">
          <p>Primary model: gpt-5.4-mini</p>
          <p>Fallback model: gpt-5.4</p>
          <p>Default timeframe: 1h</p>
          <p>Default initial capital: $10,000</p>
          <p>Saved market chart mode: {preferences?.price_chart_type ?? "candles"}</p>
        </div>
      </section>
    </div>
  );
}
