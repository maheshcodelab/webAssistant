# Production Deployment

## Low-Cost MVP Recommendation

Use managed services first:

- Frontend: Vercel
- Backend API and worker: Render or Fly.io
- PostgreSQL: Neon
- Redis: Upstash
- DNS, SSL, WAF, basic rate limits: Cloudflare
- Errors: Sentry
- Uptime checks: Better Stack

Avoid Kubernetes until traffic and team size justify the operational cost.

## Environments

Create three environments:

- `development`
- `staging`
- `production`

Each environment must have separate database, Redis, Twilio number, JWT secrets, and webhook URLs.

## Required Production Variables

Use `.env.example` as the base. Production must set:

```txt
DATABASE_URL
DIRECT_DATABASE_URL
REDIS_URL
JWT_ACCESS_SECRET
JWT_REFRESH_SECRET
ENCRYPTION_KEY
TWILIO_ACCOUNT_SID
TWILIO_AUTH_TOKEN
TWILIO_WEBHOOK_BASE_URL
TWILIO_STATUS_CALLBACK_URL
CORS_ALLOWED_ORIGINS
```

Only `NEXT_PUBLIC_*` values belong in the browser.

## Deployment Flow

1. Open pull request.
2. CI runs typecheck, lint, Prisma validate/generate, frontend build, API build, audit, and Docker builds.
3. Preview deploy frontend.
4. Deploy API to staging.
5. Run smoke checks:

```txt
GET /health
GET /ready
```

6. Merge to `main`.
7. Run Prisma migrations with `npm run api:prisma:migrate`.
8. Deploy API image.
9. Deploy worker image if split from API.
10. Deploy frontend.
11. Run production smoke checks.

## Docker

Build locally:

```sh
docker build -f Dockerfile.api -t webchat-api .
docker build -f Dockerfile.web -t webchat-web .
```

Run local production-like services:

```sh
cp .env.example .env
docker compose up --build
```

The local stack exposes:

- Web: `http://localhost:3000`
- API: `http://localhost:4000`
- Postgres: `localhost:5432`
- Redis: `localhost:6379`

## SSL

Use Cloudflare:

- SSL mode: Full strict
- HSTS: enable after validating all domains
- WAF managed rules: enabled
- Rate limits: auth, widget, SMS, and webhook endpoints

Recommended domains:

```txt
app.example.com
api.example.com
widget.example.com
```

## Scaling

MVP:

- 1 API instance
- 1 worker process
- managed Postgres
- managed Redis

Before adding a second API instance:

- Add Socket.IO Redis adapter.
- Move in-memory SMS rate limiting to Redis.
- Use distributed locks or queue workers for retry jobs.
- Confirm load balancer WebSocket behavior.

## Logging

The API emits structured JSON request logs with:

- `requestId`
- `method`
- `path`
- `statusCode`
- `durationMs`
- `businessId`
- `actorId`

Do not log JWTs, secrets, Twilio tokens, webhook signatures, or raw message bodies in production logs.

## Monitoring

MVP stack:

- Sentry for frontend/backend exceptions
- Better Stack for uptime and alerts
- Neon metrics for DB storage, CPU, and connections
- Upstash metrics for Redis
- Twilio console for delivery and spend monitoring

Alert on:

- API down for more than 1 minute
- `/ready` failing
- SMS failure spike
- retry queue growth
- Postgres connections above 80%
- p95 API latency above 1 second

## Backups

Minimum:

- Daily database backups
- 7-30 day retention
- Point-in-time recovery if available
- Monthly restore test

Also preserve:

- Prisma migrations
- DNS records
- Twilio number configuration
- environment variable inventory

## Secrets

MVP:

- Vercel environment variables for frontend
- Render/Fly secrets for backend
- GitHub Actions secrets for CI

Later:

- Doppler
- 1Password Secrets Automation
- AWS Secrets Manager
- GCP Secret Manager
