# Next.js template

This is a Next.js template with shadcn/ui.

## Adding components

To add components to your app, run the following command:

```bash
npx shadcn@latest add button
```

This will place the ui components in the `components` directory.

## Using components

To use the components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button";
```

## Stripe billing

Seeker Pro and Premium use monthly USD prices of $19 and $39. Configure their
recurring Stripe Price IDs with `STRIPE_SEEKER_PRO_PRICE_ID` and
`STRIPE_SEEKER_PREMIUM_PRICE_ID`. Stripe sends payment and subscription events
to `/api/stripe/webhook`, which syncs the user's plan through the Hireloop API.

Configure `STRIPE_WEBHOOK_SECRET` in the app environment with the signing
secret for that webhook endpoint. Subscribe the endpoint to:

- `checkout.session.completed`
- `checkout.session.async_payment_succeeded`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`

Recruiter Growth and Enterprise checkout use recurring Stripe prices configured
with `STRIPE_RECRUITER_PRO_PRICE_ID` and
`STRIPE_RECRUITER_PREMIUM_PRICE_ID`, respectively. Keep these server-only
environment variables configured in the app deployment; the ProRecruiter
Stripe product maps to Growth, and PremiumRecruiter maps to Enterprise.

Keep the Stripe secret keys and webhook signing secret out of source control.
