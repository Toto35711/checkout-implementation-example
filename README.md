# Furrchase

Furrchase is a demo storefront that showcases a complete checkout flow with NICEPAY on top of modern Next.js App Router patterns.

## Why We Chose Next.js

We chose Next.js (App Router) for this project because it fits transactional web apps that need server-driven logic and a clean full-stack workflow:

- Server Actions let us keep sensitive checkout/cart mutations on the server.
- Route Handlers make payment callback and webhook endpoints simple to implement.
- React Server Components help reduce client-side bundle size for catalog/cart pages.
- First-class TypeScript support improves reliability for payment payload modeling.
- One framework handles UI, API routes, and deployment ergonomics.

Current stack in this repo:

- Next.js `16.2.10`
- React `19.2.4`
- TypeScript `5`
- Tailwind CSS `4`

## Project Goals

- Demonstrate a realistic checkout registration call to NICEPAY.
- Redirect users to gateway payment page.
- Receive browser callback result payload.
- Receive asynchronous webhook payload as payment source of truth.
- Keep the implementation straightforward for learning and extension.

## High-Level Architecture

```mermaid
flowchart LR
	A[Catalog and Cart UI] --> B[Server Action: checkoutAction]
	B --> C[NICEPAY Registration API]
	C --> D[Redirect URL from NICEPAY]
	D --> E[Customer pays on gateway page]
	E --> F[/result callback endpoint]
	C --> G[/api/webhook async confirmation]
```

## Project Structure

```text
app/
	actions.ts                     # Add-to-cart server action
	page.tsx                       # Catalog page
	layout.tsx                     # Root layout
	globals.css                    # Global styles

	cart/
		page.tsx                     # Cart page
		actions.ts                   # Cart updates + checkout action
		checkout-form.tsx            # Checkout UI/form trigger

	api/
		result/route.ts              # Callback bridge + result renderer
		webhook/route.ts             # Async payment webhook endpoint

	components/
		add-to-cart-form.tsx         # Product add-to-cart form
		site-shell.tsx               # Shared page shell

	lib/
		demo-store.ts                # Product, cart, and payload helpers
		nicepay/
			config.ts                  # Seller data + callback/webhook URL resolver
			checkout.ts                # NICEPAY registration request + redirect parsing

	result/
		page.tsx                     # Result page route
```

## NICEPAY Integration Notes

### Checkout Registration

File: `app/lib/nicepay/checkout.ts`

- Builds a registration payload from cart/customer data.
- Generates `merchantToken` as SHA-256 of:

$$
	ext{timestamp} + \text{iMid} + \text{referenceNo} + \text{amount} + \text{merchantKey}
$$

- Sends `POST` to registration URL (default dev endpoint):
	- `https://dev.nicepay.co.id/nicepay/redirect/v2/registration`
- Validates success condition:
	- HTTP `2xx`
	- JSON response parse succeeds
	- `resultCd === "0000"`
- Resolves redirect URL using `paymentURL + tXid` or fallback fields.

### Callback vs Webhook

- Browser callback URL (`callBackUrl`) points to `/result`.
	- Used for user-facing payment result display.
- Webhook URL (`dbProcessUrl`) points to `/api/webhook`.
	- Intended as system-to-system asynchronous confirmation.
	- In production, this endpoint should be the source of truth for paid status.

### Current Webhook State

File: `app/api/webhook/route.ts`

- Accepts JSON payload and logs normalized event fields.
- Signature validation is currently a placeholder and should be implemented before production rollout.

## Environment Variables

Create a `.env.local` file with these values:

```bash
NICEPAY_IMID=IONPAYTEST
NICEPAY_MERCHANT_KEY=your_merchant_key
NICEPAY_REGISTRATION_URL=https://dev.nicepay.co.id/nicepay/redirect/v2/registration
STORE_URL=http://localhost:3000
```

Notes:

- `NICEPAY_MERCHANT_KEY` is required.
- `STORE_URL` is used to build callback and webhook URLs.
- Switch `NICEPAY_REGISTRATION_URL` to production endpoint when going live.

## Local Development

Install dependencies and run the app:

```bash
npm install
npm run dev
```

Open:

- `http://localhost:3000` for storefront
- `http://localhost:3000/cart` for cart and checkout

## API Endpoints

- `GET /api/webhook`
	- Health/help response indicating expected POST JSON payload.
- `POST /api/webhook`
	- Receives NICEPAY async event payload.
- `GET /api/result`
	- Renders HTML payment result view from query params.
- `POST /api/result`
	- Accepts form callback then redirects to `/result` with query params.

## NICEPAY Docs References

- NICEPAY Developer Guide: https://docs.nicepay.co.id/
- NICEPAY Main Site: https://nicepay.co.id/
- Registration endpoint used in this repo (dev):
	- https://dev.nicepay.co.id/nicepay/redirect/v2/registration

Always verify required fields, signature/encryption requirements, and callback/webhook contract against the latest NICEPAY docs for your account and environment.

## Production Readiness Checklist

- Implement webhook signature verification.
- Persist orders and payment states in a database.
- Make webhook idempotent (safe to retry).
- Add observability (structured logs + alerting).
- Store secrets in a secure runtime secret manager.
- Add integration tests for checkout registration and callback parsing.
