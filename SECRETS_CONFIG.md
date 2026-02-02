# 🔐 Secrets & API Keys Configuration

> Complete guide to all required API keys and secrets

---

## 📋 Quick Reference

| Secret Name | Required | Purpose |
|-------------|----------|---------|
| `DEEPSEEK_API_KEY` | ✅ Yes | AI slide generation |
| `STRIPE_SECRET_KEY` | ✅ Yes | Payment processing |
| `STRIPE_WEBHOOK_SECRET` | ✅ Yes | Webhook verification |
| `PIXABAY_API_KEY` | Optional | Image search |
| `SUPABASE_URL` | Auto | Database URL |
| `SUPABASE_ANON_KEY` | Auto | Public API key |
| `SUPABASE_SERVICE_ROLE_KEY` | Auto | Admin API key |

---

## 🤖 DeepSeek API Key

**Purpose:** Powers AI slide content generation

### How to Get

1. Go to [platform.deepseek.com](https://platform.deepseek.com)
2. Create an account or sign in
3. Navigate to **API Keys**
4. Click **Create new secret key**
5. Copy the key (starts with `sk-`)

### Pricing

| Model | Input (per 1M tokens) | Output (per 1M tokens) |
|-------|----------------------|------------------------|
| deepseek-chat | $0.14 | $0.28 |

**Estimated cost per presentation:** $0.001 - $0.01

### Add to Project

```
Secret Name: DEEPSEEK_API_KEY
Value: sk-xxxxxxxxxxxxxxxxxxxxxxxx
```

---

## 💳 Stripe Secret Key

**Purpose:** Process payments, manage subscriptions

### How to Get

1. Go to [dashboard.stripe.com](https://dashboard.stripe.com)
2. Navigate to **Developers** → **API keys**
3. Copy the **Secret key**

### Test vs Live Keys

| Mode | Key Prefix | When to Use |
|------|------------|-------------|
| Test | `sk_test_` | Development & testing |
| Live | `sk_live_` | Production |

### Add to Project

```
Secret Name: STRIPE_SECRET_KEY
Value: sk_test_xxxxx or sk_live_xxxxx
```

---

## 🔗 Stripe Webhook Secret

**Purpose:** Verify webhook events from Stripe

### How to Get

1. Go to **Developers** → **Webhooks**
2. Click on your webhook endpoint
3. Click **Reveal** under "Signing secret"
4. Copy the secret (starts with `whsec_`)

### Add to Project

```
Secret Name: STRIPE_WEBHOOK_SECRET
Value: whsec_xxxxxxxxxxxxxxxxxxxxxxxx
```

---

## 🖼️ Pixabay API Key (Optional)

**Purpose:** Image search for slides

### How to Get

1. Go to [pixabay.com/api/docs](https://pixabay.com/api/docs/)
2. Create account or sign in
3. Your API key is shown on the documentation page

### Usage Limits (Free)

- 5,000 requests per hour
- Attribution required

### Add to Project

```
Secret Name: PIXABAY_API_KEY
Value: 12345678-xxxxxxxxxxxxxxxxx
```

---

## 🗄️ Supabase Keys (Auto-Configured)

These are automatically configured when using Lovable Cloud:

### SUPABASE_URL

Your project's API URL:
```
https://YOUR_PROJECT_ID.supabase.co
```

### SUPABASE_ANON_KEY

Public API key for client-side operations:
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### SUPABASE_SERVICE_ROLE_KEY

Admin key for server-side operations:
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

⚠️ **Never expose SERVICE_ROLE_KEY in frontend code!**

---

## 📍 Where to Add Secrets

### Lovable Cloud

1. Open your project in Lovable
2. Click the **Cloud** icon in left sidebar
3. Go to **Secrets**
4. Click **Add Secret**
5. Enter name and value
6. Click **Save**

### Supabase Dashboard

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard)
2. Select your project
3. Go to **Project Settings** → **Secrets**
4. Click **New secret**
5. Enter name and value
6. Click **Add**

---

## ✅ Verification

### Check Secrets Are Set

Run this in your edge function to verify:

```typescript
console.log('DeepSeek:', Deno.env.get('DEEPSEEK_API_KEY') ? '✅ Set' : '❌ Missing');
console.log('Stripe:', Deno.env.get('STRIPE_SECRET_KEY') ? '✅ Set' : '❌ Missing');
console.log('Webhook:', Deno.env.get('STRIPE_WEBHOOK_SECRET') ? '✅ Set' : '❌ Missing');
console.log('Pixabay:', Deno.env.get('PIXABAY_API_KEY') ? '✅ Set' : '⚠️ Optional');
```

### Test API Keys

**DeepSeek:**
```bash
curl https://api.deepseek.com/v1/models \
  -H "Authorization: Bearer YOUR_DEEPSEEK_KEY"
```

**Stripe:**
```bash
curl https://api.stripe.com/v1/customers \
  -u YOUR_STRIPE_SECRET_KEY:
```

**Pixabay:**
```bash
curl "https://pixabay.com/api/?key=YOUR_PIXABAY_KEY&q=test"
```

---

## 🔒 Security Best Practices

1. **Never commit secrets** to version control
2. **Use different keys** for test and production
3. **Rotate keys** periodically
4. **Monitor usage** for unusual activity
5. **Set spending limits** on paid APIs
6. **Restrict key permissions** where possible

---

## 🆘 Troubleshooting

### "Invalid API Key" Errors

- Verify the key is copied correctly (no extra spaces)
- Check if using test key in production (or vice versa)
- Confirm the key hasn't been revoked

### "Secret Not Found" Errors

- Verify secret name matches exactly (case-sensitive)
- Redeploy edge functions after adding secrets
- Check secrets are in the correct project

### Webhook Signature Errors

- Ensure `STRIPE_WEBHOOK_SECRET` matches the endpoint
- Verify endpoint URL is correct in Stripe dashboard
- Check webhook is using the correct mode (test/live)

---

## 📊 Cost Estimation

### Monthly Costs (Estimated)

| Service | Free Tier | Paid Usage |
|---------|-----------|------------|
| DeepSeek | Pay per use | ~$0.01/presentation |
| Stripe | 2.9% + $0.30 per txn | Based on revenue |
| Pixabay | 5K requests/hour | Free |
| Supabase | 50K users | $25/mo+ |

### Example: 1,000 Users/Month

| Item | Cost |
|------|------|
| AI Generation (avg 5 presentations/user) | $50 |
| Stripe fees (100 subscriptions @ $19) | ~$85 |
| Supabase | Free tier |
| **Total** | ~$135/month |

Revenue: $1,900/month (100 Pro subscribers)
**Profit margin: ~93%**
