# Twilio SMS Integration

## 1. Webhook Flow

Outbound SMS:

```txt
Agent sends reply
  -> SmsController
  -> SmsService validates tenant, conversation, customer phone, and sender configuration
  -> Message row created as QUEUED
  -> SmsLog row created as QUEUED
  -> Twilio Messages API called with StatusCallback
  -> SmsLog stores MessageSid
  -> Message moves to SENT
  -> Twilio status callback updates SENT, DELIVERED, UNDELIVERED, or FAILED
```

Inbound SMS:

```txt
Twilio posts inbound webhook
  -> TwilioSignatureGuard validates X-Twilio-Signature
  -> Business resolved by To number
  -> Customer resolved or created by From number
  -> Existing open conversation reused, otherwise new conversation created
  -> Message and SmsLog created in one transaction
  -> agentUnreadCount increments
```

## 2. Security Validation

- Validate `X-Twilio-Signature` using the Twilio helper library.
- Build the validation URL from `TWILIO_WEBHOOK_BASE_URL` in production so proxies and load balancers do not break signature checks.
- Keep Twilio webhooks public but signature-protected.
- Use `MessageSid` as the idempotency key for inbound and status callbacks.
- Resolve tenants from trusted server-side mappings, not request-provided business IDs.

## 3. Failure Handling

- Provider send errors mark both `Message` and `SmsLog` as `FAILED`.
- Delivery callbacks with `failed` or `undelivered` create `SmsRetryJob`.
- Retry jobs use exponential backoff with a maximum delay.
- Retries are capped by `maxAttempts`.
- Unknown inbound numbers are logged and ignored instead of creating cross-tenant data.

## 4. Message Synchronization

`Message` is the user-facing conversation timeline. `SmsLog` is the provider audit and billing record. They are linked one-to-one when an SMS maps to a chat message.

Status synchronization:

- Twilio queued/sending/sent -> Message `SENT`
- Twilio delivered -> Message `DELIVERED`
- Twilio failed/undelivered -> Message `FAILED`

Realtime delivery should subscribe to these updates later through the messaging event bus or transactional outbox.

## 5. Cost Optimization

- Prefer Messaging Services for sender pooling and carrier compliance.
- Store `segments`, `price`, and `currency` when Twilio returns them.
- Enforce per-agent and per-business rate limits before provider calls.
- Cap message length to avoid accidental multi-segment SMS blasts.
- Skip SMS when the visitor is still actively online in webchat unless the agent explicitly chooses SMS.
- Aggregate `SmsLog` by business for usage billing.
