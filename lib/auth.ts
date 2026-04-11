import type { SessionUser } from "@/types/auth";

const TOKEN_KEY = "stratix_access_token";
const USER_KEY = "stratix_session_user";
const GUEST_KEY = "stratix_guest_session_id";

export function getAuthToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token: string): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearAuthToken(): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.removeItem(TOKEN_KEY);
}

export function getStoredUser(): SessionUser | null {
  if (typeof window === "undefined") {
    return null;
  }
  const raw = window.localStorage.getItem(USER_KEY);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as SessionUser;
  } catch {
    return null;
  }
}

export function setStoredUser(user: SessionUser): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearStoredUser(): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.removeItem(USER_KEY);
}

export function clearSession(): void {
  clearAuthToken();
  clearStoredUser();
}

export function getGuestSessionId(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  const existing = window.localStorage.getItem(GUEST_KEY);
  if (existing) {
    return existing;
  }
  const nextValue = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `guest-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  window.localStorage.setItem(GUEST_KEY, nextValue);
  return nextValue;
}
