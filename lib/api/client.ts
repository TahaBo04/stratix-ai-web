import { getAuthToken, getGuestSessionId } from "@/lib/auth";

export class ApiError extends Error {
  status: number;
  requestId?: string;

  constructor(message: string, status: number, requestId?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.requestId = requestId;
  }
}

function getApiBaseUrl(): string {
  return "/api/proxy";
}

async function readError(response: Response): Promise<{ message: string; requestId?: string }> {
  try {
    const payload = await response.json() as {
      detail?: string;
      request_id?: string;
      error?: { message?: string };
    };
    return {
      message: payload.detail ?? payload.error?.message ?? `${response.status} ${response.statusText}`,
      requestId: payload.request_id,
    };
  } catch {
    return {
      message: `${response.status} ${response.statusText}`,
      requestId: response.headers.get("x-request-id") ?? undefined,
    };
  }
}

function buildHeaders(initHeaders?: HeadersInit): Headers {
  const headers = new Headers(initHeaders);
  const token = getAuthToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  } else {
    const guestSessionId = getGuestSessionId();
    if (guestSessionId) {
      headers.set("x-stratix-guest-id", guestSessionId);
    }
  }
  return headers;
}

function mapStatusMessage(status: number, fallback: string): string {
  if (status === 401) {
    return "Your session expired or is no longer valid. Sign in again and retry.";
  }
  if (status === 403) {
    return "You do not have access to this STRATIX resource.";
  }
  if (status === 409) {
    return fallback;
  }
  if (status >= 500) {
    return fallback || "The STRATIX API hit a server-side error. Retry in a moment.";
  }
  return fallback;
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, {
      cache: "no-store",
      ...init,
      headers: buildHeaders(init?.headers)
    });
  } catch {
    throw new ApiError("Unable to reach the STRATIX API. Check the frontend proxy deployment and backend health.", 502);
  }

  if (!response.ok) {
    const { message, requestId } = await readError(response);
    throw new ApiError(mapStatusMessage(response.status, message), response.status, requestId);
  }
  return response.json() as Promise<T>;
}

export async function apiGet<T>(path: string): Promise<T> {
  return requestJson<T>(path);
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  return requestJson<T>(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });
}

export async function apiPatch<T>(path: string, body: unknown): Promise<T> {
  return requestJson<T>(path, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });
}
