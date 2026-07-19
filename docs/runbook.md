# Operations Runbook

## Smoke Checks

```sh
curl https://api.example.com/health
curl https://api.example.com/ready
```

`/health` proves the process is alive. `/ready` proves dependencies are reachable.

## Twilio Webhooks

Configure:

```txt
Inbound SMS: https://api.example.com/api/v1/webhooks/twilio/inbound-sms
Status callback: https://api.example.com/api/v1/webhooks/twilio/status-callback
```

If webhooks fail:

1. Check Twilio debugger.
2. Confirm `TWILIO_WEBHOOK_BASE_URL` exactly matches the public API origin.
3. Confirm `TWILIO_AUTH_TOKEN` is the production token.
4. Check API logs by `requestId`.

## Database Migration

Run migrations as a release step, not on every API container boot:

```sh
npm run api:prisma:migrate
```

Rollback strategy is forward-fix unless the migration is explicitly reversible and tested.

## Incident Checklist

1. Confirm `/health` and `/ready`.
2. Check provider status pages.
3. Check API logs and Sentry.
4. Check database connection count.
5. Check Redis availability.
6. Check Twilio delivery errors and account balance.
7. Pause retries if retry volume is worsening provider failures.

## Backup Restore Test

Monthly:

1. Restore latest backup to staging.
2. Run Prisma migrations.
3. Run smoke checks.
4. Verify representative conversations/messages.
5. Record restore time and any manual steps.
