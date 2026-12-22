# API documentation

## POST /api/leads
Body:
```json
{
  "customerName": "Aarav Patel",
  "mobile": "9876543210",
  "city": "Vadodara",
  "serviceNumber": 1,
  "description": "Need help with the requested service"
}
```
Returns 201 with allocation status. Returns 409 for duplicate mobile/service.

## GET /api/dashboard
Returns providers with quota counters and assigned leads. Dashboard polls this endpoint every four seconds.

## POST /api/subscribe
Body: `{ "providerNumber": 1 }`
Creates a pending payment record. It does not activate the subscription.

## POST /api/webhook/payment-success
Headers: `Content-Type: application/json`, `x-payment-signature: <HMAC-SHA256>`.
Body: `{ "eventId": "unique-event-id", "paymentId": "<MongoDB id>", "status": "success" }`.
Status can be `success` or `failed`.

## POST /api/test-tools
Header: `x-test-tools-key: <TEST_TOOLS_KEY>`.
Body examples:
- `{ "action": "one" }`
- `{ "action": "ten" }`
- `{ "action": "twenty" }`
- `{ "action": "success" }`
- `{ "action": "failed" }`
- `{ "action": "duplicate" }`
- `{ "action": "invalid" }`
- `{ "action": "quotas" }`
- `{ "action": "pending" }`
- `{ "action": "retry" }`
