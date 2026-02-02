# 💳 Stripe Integration Setup Guide

> Complete guide to configuring Stripe payments

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Create Stripe Account](#create-stripe-account)
3. [Create Products & Prices](#create-products--prices)
4. [Configure Webhook](#configure-webhook)
5. [Add API Keys](#add-api-keys)
6. [Update Admin Panel](#update-admin-panel)
7. [Test Payment Flow](#test-payment-flow)
8. [Go Live Checklist](#go-live-checklist)

---

## ✅ Prerequisites

- Stripe account (free to create)
- Access to Lovable Cloud or Supabase dashboard
- Admin access to your MyPPTAI installation

---

## 1️⃣ Create Stripe Account

1. Go to [stripe.com](https://stripe.com)
2. Click "Start now" and create an account
3. Complete email verification
4. You'll start in **Test Mode** (toggle in top-right)

---

## 2️⃣ Create Products & Prices

### Navigate to Products

1. Go to [Stripe Dashboard](https://dashboard.stripe.com)
2. Click **Products** in the left sidebar
3. Click **+ Add product**

### Create Pro Plan

| Field | Value |
|-------|-------|
| **Name** | Pro Plan |
| **Description** | 100 presentations per month |
| **Pricing model** | Standard pricing |
| **Price** | $19.00 USD |
| **Billing period** | Monthly |

After creating, copy the **Price ID** (starts with `price_`)

### Create Enterprise Plan

| Field | Value |
|-------|-------|
| **Name** | Enterprise Plan |
| **Description** | Unlimited presentations |
| **Pricing model** | Standard pricing |
| **Price** | $49.00 USD |
| **Billing period** | Monthly |

After creating, copy the **Price ID** (starts with `price_`)

### Price ID Reference

Save these for later configuration:

```
Pro Plan Price ID:        price_XXXXXXXXXXXXXX
Enterprise Plan Price ID: price_YYYYYYYYYYYYYY
```

---

## 3️⃣ Configure Webhook

### Create Webhook Endpoint

1. Go to **Developers** → **Webhooks**
2. Click **+ Add endpoint**
3. Enter endpoint URL:
   ```
   https://YOUR_PROJECT_ID.supabase.co/functions/v1/stripe-webhook
   ```
   Replace `YOUR_PROJECT_ID` with your Supabase project ID.

4. Select events to listen to:
   - ✅ `checkout.session.completed`
   - ✅ `customer.subscription.created`
   - ✅ `customer.subscription.updated`
   - ✅ `customer.subscription.deleted`
   - ✅ `invoice.payment_succeeded`
   - ✅ `invoice.payment_failed`

5. Click **Add endpoint**

### Copy Webhook Secret

After creating the webhook:
1. Click on the webhook endpoint
2. Click **Reveal** under "Signing secret"
3. Copy the secret (starts with `whsec_`)

```
Webhook Secret: whsec_XXXXXXXXXXXXXXXXXXXXXX
```

---

## 4️⃣ Add API Keys

### Get API Keys from Stripe

1. Go to **Developers** → **API keys**
2. Copy the **Secret key** (starts with `sk_test_` or `sk_live_`)

### Add to Lovable Cloud / Supabase

Add these secrets to your project:

| Secret Name | Value |
|-------------|-------|
| `STRIPE_SECRET_KEY` | `sk_test_XXXXX` or `sk_live_XXXXX` |
| `STRIPE_WEBHOOK_SECRET` | `whsec_XXXXX` |

**In Lovable Cloud:**
1. Open your project
2. Click the Cloud icon in the left sidebar
3. Go to **Secrets**
4. Add each secret

**In Supabase Dashboard:**
1. Go to **Project Settings** → **Secrets**
2. Add each secret

---

## 5️⃣ Update Admin Panel

### Configure Pricing in Admin

1. Log in to your app as admin
2. Go to `/admin`
3. Click **Pricing** tab
4. Update the following:

**Pro Plan:**
- Price: `$19`
- Credits: `100`
- Stripe Price ID: `price_XXXXXX` (from step 2)

**Enterprise Plan:**
- Price: `$49`
- Credits: `Unlimited`
- Stripe Price ID: `price_YYYYYY` (from step 2)

5. Click **Save Changes**

---

## 6️⃣ Test Payment Flow

### Enable Test Mode

Ensure you're using **test** API keys:
- Secret key starts with `sk_test_`
- Webhook uses test endpoint

### Test Card Numbers

Use these test cards in Stripe Checkout:

| Card Number | Result |
|-------------|--------|
| `4242 4242 4242 4242` | Successful payment |
| `4000 0000 0000 9995` | Declined (insufficient funds) |
| `4000 0000 0000 0341` | Declined (card error) |

Use any future expiry date and any 3-digit CVC.

### Test the Flow

1. Sign up as a new user
2. Go to `/pricing`
3. Click "Subscribe" on Pro plan
4. Complete checkout with test card
5. Verify:
   - Webhook received (check Stripe dashboard)
   - User's plan updated to "pro"
   - Credits increased to 100

### Check Webhook Events

1. Go to **Developers** → **Webhooks**
2. Click your endpoint
3. View **Recent events**
4. All events should show ✅ success

---

## 7️⃣ Go Live Checklist

### Before Going Live

- [ ] Products created in **Live mode**
- [ ] Webhook endpoint created in **Live mode**
- [ ] Live API keys (`sk_live_`) added to secrets
- [ ] Live webhook secret (`whsec_`) updated
- [ ] Admin panel updated with live Price IDs
- [ ] Test a real payment with your own card
- [ ] Set up Stripe tax settings (if required)
- [ ] Configure receipt emails in Stripe

### Switch to Live Mode

1. Toggle to **Live mode** in Stripe dashboard (top-right)
2. Create new products/prices in live mode (or copy from test)
3. Create new webhook endpoint with live URL
4. Update secrets with live keys:
   - `STRIPE_SECRET_KEY` → `sk_live_XXXXX`
   - `STRIPE_WEBHOOK_SECRET` → new `whsec_XXXXX`
5. Update Price IDs in Admin Panel

---

## 🔧 Troubleshooting

### Webhook Not Receiving Events

1. Check endpoint URL is correct
2. Verify `STRIPE_WEBHOOK_SECRET` matches
3. Check Supabase function logs for errors
4. Ensure function is deployed

### Payment Succeeds but Plan Not Updated

1. Check webhook events in Stripe dashboard
2. Look for error messages in event details
3. Check edge function logs in Supabase
4. Verify user email matches between app and Stripe

### Customer Not Found Error

The system creates Stripe customers automatically. If issues persist:
1. Check user is logged in during checkout
2. Verify email is set on user account
3. Check edge function logs for errors

---

## 📊 Plan Configuration Reference

### Product to Plan Mapping

Update `stripe-webhook/index.ts` if you change products:

```typescript
const PRODUCT_PLAN_MAP: Record<string, { plan: string; credits: number }> = {
  'prod_XXXXXX': { plan: 'pro', credits: 100 },
  'prod_YYYYYY': { plan: 'enterprise', credits: 999999 },
};
```

### Price to Plan Mapping

```typescript
const PRICE_PLAN_MAP: Record<string, { plan: string; credits: number }> = {
  'price_XXXXXX': { plan: 'pro', credits: 100 },
  'price_YYYYYY': { plan: 'enterprise', credits: 999999 },
};
```

---

## 🔒 Security Notes

1. **Never expose** `STRIPE_SECRET_KEY` in frontend code
2. **Always verify** webhook signatures
3. **Use HTTPS** for all webhook endpoints
4. **Rotate keys** if compromised
5. **Monitor** webhook events for failed deliveries

---

## 📚 Stripe Resources

- [Stripe Dashboard](https://dashboard.stripe.com)
- [Stripe Documentation](https://stripe.com/docs)
- [Test Card Numbers](https://stripe.com/docs/testing#cards)
- [Webhook Events](https://stripe.com/docs/webhooks)
- [Customer Portal Setup](https://stripe.com/docs/customer-management/portal-deep-link)
