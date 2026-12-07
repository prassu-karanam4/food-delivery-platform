# Deploying FastBite

This covers three ways to run the full stack (frontend + backend +
MongoDB + Redis) beyond `npm run dev`: locally with Docker Compose, and
in production on managed cloud platforms.

## Option 1 — Docker Compose (local, production-like)

The fastest way to run the *entire* stack — including MongoDB and Redis,
no separate installs — exactly as it would run in production.

```bash
# From the repo root — Compose reads variable substitution (${VAR} in
# docker-compose.yml) from a .env file at the repo root specifically,
# not from backend/.env (that file is only used by `npm run dev` outside Docker).
cp backend/.env.example .env
# Edit .env and set at least JWT_ACCESS_SECRET and JWT_REFRESH_SECRET
docker compose up --build
```

- Frontend: http://localhost:3000
- Backend: http://localhost:5000 (health check at `/health`)
- MongoDB and Redis run as internal services — nothing to install locally.

Required env vars (`JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`) are read
from the root `.env` file by Compose; everything else (Razorpay/Stripe/
Sentry keys) is optional and the app runs correctly without them, per
every earlier phase's "gracefully absent" pattern.

To rebuild after code changes: `docker compose up --build`. To stop:
`docker compose down` (add `-v` to also wipe the MongoDB/Redis volumes).

## Option 2 — Split cloud deployment (recommended for production)

Frontend and backend deploy independently, each to the platform that
suits it best.

### Frontend → Vercel (or any Next.js host)

1. Push the repo to GitHub.
2. Import it in Vercel, set the **root directory** to the repo root
   (not `backend/`).
3. Add environment variables (Vercel dashboard → Settings → Environment
   Variables) — everything in `.env.example` prefixed `NEXT_PUBLIC_*`.
   Point `NEXT_PUBLIC_API_BASE_URL` at your deployed backend's `/api`.
4. Deploy. Vercel builds with `next build` automatically — no
   Dockerfile needed here; that's provided for self-hosting instead.

### Backend → Railway / Render / Fly.io (any Docker-friendly host)

All three support "deploy from a Dockerfile" directly:

1. Point the service at `backend/Dockerfile` (root directory `backend/`).
2. Set every env var from `backend/.env.example` in the platform's
   dashboard — `MONGODB_URI` and `REDIS_URL` should point at the managed
   databases from Option 3 below, not `localhost`.
3. Expose port `5000` (matches `EXPOSE 5000` in the Dockerfile).
4. Point the platform's health check at `GET /health`.
5. Once deployed, update the frontend's `NEXT_PUBLIC_API_BASE_URL` and
   redeploy the frontend.

### Managed MongoDB + Redis

- **MongoDB Atlas** (free tier available): create a cluster, add a
  database user, allow your backend host's IP (or `0.0.0.0/0` for
  platforms with dynamic IPs, tightened once you know the egress range),
  copy the connection string into `MONGODB_URI`.
- **Redis**: Upstash or Redis Cloud both have free tiers with a
  connection string that drops straight into `REDIS_URL`.

## Environment variable checklist

Every variable is documented in `.env.example` (frontend) and
`backend/.env.example`. The ones that matter for a working production
deployment (everything else is optional and the app degrades gracefully
without it, per the "demo mode" pattern used throughout this build):

| Variable | Where | Required for |
|---|---|---|
| `MONGODB_URI` | backend | Everything — the app won't boot without it |
| `REDIS_URL` | backend | Everything — same |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | backend | Any authenticated request |
| `CLIENT_URL` | backend | CORS — must match your deployed frontend's origin exactly |
| `NEXT_PUBLIC_API_BASE_URL` | frontend | Frontend calling the backend at all |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | backend | Real payments (Phase 8) — omit to leave payments in demo mode |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | frontend | Real map tiles (Phase 9) — omit to use the fallback illustration |
| `SENTRY_DSN` | backend | Error monitoring — omit to log to files only |

**Never commit `.env` or `.env.local` files** — both are already
git-ignored. Secrets belong in your platform's environment variable
dashboard, not in the repo.

## Build verification

CI (`.github/workflows/ci.yml`) runs on every push/PR to `main`: lint,
type-check, and a full production build, for both the frontend and the
backend independently. A red CI check means the build is genuinely
broken — treat it as a merge blocker.

To run the same checks locally before pushing:

```bash
# Frontend
npm run lint && npm run type-check && npm run build

# Backend
cd backend
npm run lint && npm run type-check && npm run build
```

## Database indexes

All indexes are defined directly on the Mongoose schemas in
`backend/src/models/*.ts` and are created automatically the first time
each model connects (Mongoose calls `createIndexes()` on startup in
development; in production, consider running `syncIndexes()` once
during deploy rather than relying on the implicit background build,
since implicit index builds can be slow on a large existing collection).
See the "Indexes at a glance" table in `backend/README.md` for what
exists and why.

## Security hardening already in place

- Helmet security headers + a matching set on the frontend
  (`next.config.mjs`'s `headers()`) for deployments not already behind a
  host that sets these (Vercel does; a bare Docker deployment doesn't).
- `express-mongo-sanitize` and `hpp` on every backend request.
- Tiered rate limiting — general API limiter plus stricter ones on
  OTP-send and login endpoints specifically.
- `trust proxy` is enabled automatically in production so rate limiting
  reads the real client IP through Docker/a load balancer instead of
  bucketing all traffic under one address.
- JWT secrets, database credentials, and gateway keys are never in the
  codebase — only referenced by name in `.env.example` files.
