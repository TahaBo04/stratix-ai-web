# STRATIX AI Web

Next.js frontend for STRATIX AI with a marketing site, app shell, strategy builder, backtest dashboard, history view, and supporting product pages.

## Quickstart
```bash
cp .env.example .env.local
npm install
npm run dev
```

The web app now defaults to a same-origin proxy at `/api/proxy/*`.
Set `STRATIX_API_BASE_URL` in `.env.local` or in Vercel project settings so the proxy can forward requests to the FastAPI backend.
