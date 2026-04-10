import { NextRequest, NextResponse } from "next/server";

const DEFAULT_LOCAL_API_BASE_URL = "http://127.0.0.1:8000";
const REQUEST_TIMEOUT_MS = 20_000;

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type RouteContext = {
  params: {
    path: string[];
  };
};

function resolveApiBaseUrl(): string | null {
  const configured = process.env.STRATIX_API_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL;
  if (configured) {
    return configured.replace(/\/$/, "");
  }
  if (process.env.NODE_ENV !== "production") {
    return DEFAULT_LOCAL_API_BASE_URL;
  }
  return null;
}

async function proxyRequest(request: NextRequest, { params }: RouteContext): Promise<NextResponse> {
  const apiBaseUrl = resolveApiBaseUrl();

  if (!apiBaseUrl) {
    return NextResponse.json(
      {
        detail: "STRATIX API upstream is not configured for this deployment. Set STRATIX_API_BASE_URL on the web app."
      },
      { status: 503 }
    );
  }

  const search = request.nextUrl.search || "";
  const targetUrl = `${apiBaseUrl}/${params.path.join("/")}${search}`;
  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.set("x-stratix-proxy", "stratix-ai-web");

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const upstreamResponse = await fetch(targetUrl, {
      method: request.method,
      headers,
      body: request.method === "GET" || request.method === "HEAD" ? undefined : await request.text(),
      cache: "no-store",
      redirect: "manual",
      signal: controller.signal,
    });

    const responseHeaders = new Headers();
    const contentType = upstreamResponse.headers.get("content-type");
    const requestId = upstreamResponse.headers.get("x-request-id");

    if (contentType) {
      responseHeaders.set("content-type", contentType);
    }
    if (requestId) {
      responseHeaders.set("x-request-id", requestId);
    }

    return new NextResponse(await upstreamResponse.arrayBuffer(), {
      status: upstreamResponse.status,
      headers: responseHeaders,
    });
  } catch {
    return NextResponse.json(
      {
        detail: "Unable to reach the STRATIX API upstream. Check STRATIX_API_BASE_URL and the backend deployment health."
      },
      { status: 502 }
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function GET(request: NextRequest, context: RouteContext): Promise<NextResponse> {
  return proxyRequest(request, context);
}

export async function POST(request: NextRequest, context: RouteContext): Promise<NextResponse> {
  return proxyRequest(request, context);
}

export async function PATCH(request: NextRequest, context: RouteContext): Promise<NextResponse> {
  return proxyRequest(request, context);
}

export async function PUT(request: NextRequest, context: RouteContext): Promise<NextResponse> {
  return proxyRequest(request, context);
}

export async function DELETE(request: NextRequest, context: RouteContext): Promise<NextResponse> {
  return proxyRequest(request, context);
}
