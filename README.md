# Prowider — Lead Generation & Automatic Distribution

A Next.js + MongoDB assignment implementation. The app includes customer enquiries, database-backed lead allocation, provider dashboards with polling updates, subscription/payment webhook simulation, and a protected testing panel.

## Stack
- Next.js App Router + React + TypeScript
- MongoDB + Mongoose
- Zod validation
- MongoDB transactions and unique indexes for allocation consistency

## 1. Requirements
- Node.js 20+
- MongoDB Atlas, or a MongoDB replica set. **Transactions require a replica set**; Atlas clusters support this.
- npm

## 2. Setup
1. Extract the ZIP.
2. Open this folder in VS Code.
3. Install packages:
   ```bash
   npm install
   ```
4. Copy `.env.example` to `.env.local`.
5. Replace `MONGODB_URI`, `TEST_TOOLS_KEY`, and `PAYMENT_WEBHOOK_SECRET` with your own values. Do not share or commit `.env.local`.
6. Seed initial services/providers:
   ```bash
   npm run seed
   ```
7. Start:
   ```bash
   npm run dev
   ```
8. Open `http://localhost:3000`.

## 3. Pages
- `/` — landing page
- `/request-service` — public customer enquiry form
- `/dashboard` — all eight providers and their assigned leads
- `/test-tools` — protected test panel (enter `TEST_TOOLS_KEY`)

## 4. Database design
- `services`: three service records.
- `providers`: eight providers, offered services, active flag, subscription status, monthly quota, current-month counter, persistent round-robin cursor.
- `leads`: customer enquiry; unique compound index on `(mobile, serviceNumber)` prevents duplicate service requests.
- `assignments`: provider-to-lead join records; unique compound index on `(leadId, providerId)` prevents duplicate assignments. Notification status and attempts are stored here.
- `payments`: pending/success/failed payment records.
- `paymentevents`: idempotency and audit history for webhook events.

## 5. Allocation rules
- Service 1: Provider 1 is mandatory; two more from Providers 2–4.
- Service 2: Provider 5 is mandatory; two more from Providers 6–8.
- Service 3: Providers 1 and 4 are mandatory; one more from Providers 2, 3, 5, 6, 7, 8.
- The extra providers are selected in persistent round-robin order.
- Every allocation runs in a MongoDB transaction. Provider quota updates are conditional atomic updates. If a mandatory provider is inactive, unsubscribed, or out of quota, the lead remains pending with a reason instead of breaking the mandatory rule.
- The monthly counter resets lazily when the UTC month changes.

## 6. Concurrency and duplicate protection
- MongoDB unique index on lead mobile + service.
- MongoDB unique index on lead + provider assignment.
- Multi-document transactions prevent partially completed allocations.
- Conditional provider counter updates prevent quota overrun.
- The database is the source of truth; frontend checks are not relied upon.

> Important: transactions are not available on a standalone local MongoDB server. Use MongoDB Atlas or configure your local server as a replica set.

## 7. Payment webhook simulation
- `POST /api/subscribe` body: `{ "providerNumber": 1 }`
- `POST /api/webhook/payment-success` expects JSON:
  `{ "eventId": "evt_unique", "paymentId": "<payment id>", "status": "success" }`
  or status `failed`.
- Header: `x-payment-signature` = HMAC-SHA256 of the exact raw JSON request body using `PAYMENT_WEBHOOK_SECRET`.
- The webhook activates subscription and resets quota only after a verified success event.
- Event IDs are unique; duplicate webhook deliveries do not repeat quota reset.
- The test panel generates valid/invalid signatures and duplicate events for demonstration.

## 8. API summary
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/leads` | Validate, save and allocate a customer enquiry |
| GET | `/api/dashboard` | Return providers and assigned leads |
| POST | `/api/subscribe` | Create pending payment record |
| POST | `/api/webhook/payment-success` | Verify and process payment event |
| POST | `/api/test-tools` | Protected test actions |

## 9. Test panel security
Set a strong `TEST_TOOLS_KEY` in `.env.local`. Every `/api/test-tools` request must send that value in the `x-test-tools-key` header. Do not expose this key in client code or commit it. The page asks the tester to enter it manually.

## 10. Deployment
Deploy to Vercel or another Node-compatible host:
1. Push this project to GitHub.
2. Import the repository into Vercel.
3. Add `MONGODB_URI`, `TEST_TOOLS_KEY`, and `PAYMENT_WEBHOOK_SECRET` as environment variables.
4. Deploy.
5. Run `npm run seed` once against the production database (locally with production `MONGODB_URI`, or through a one-off deployment command).
6. Test all pages and APIs using the deployed URL.

A live URL cannot be created by this ZIP alone; you must connect your own hosting account and database credentials.

## Notes / limitations
- The assignment requests a retry path for provider email notification failure. This project persists notification state and exposes a retry action, but actual email sending is intentionally a stub because no mail provider credentials were supplied. Add an email provider (e.g. Resend) to deliver real messages.
- The provider dashboard uses 4-second polling for near-real-time updates.
- `/test-tools` is protected at the API layer; it cannot activate a subscription without the secret.
- The demo does not include provider authentication because the PDF explicitly asks for a common testing dashboard displaying all eight providers.
