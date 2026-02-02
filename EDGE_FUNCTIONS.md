# ⚡ Edge Functions - API Reference

> Complete documentation for all 14 serverless functions

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Authentication Functions](#authentication-functions)
3. [AI Generation Functions](#ai-generation-functions)
4. [Payment Functions](#payment-functions)
5. [Utility Functions](#utility-functions)
6. [Admin Functions](#admin-functions)

---

## 🔍 Overview

| Function | Purpose | Auth | Rate Limited |
|----------|---------|------|--------------|
| `admin-setup` | Create first admin | No | Yes (IP) |
| `admin-settings` | Manage admin config | JWT + Admin | No |
| `admin-users` | User management | JWT + Admin | No |
| `generate-outline` | AI outline generation | JWT | Quota |
| `generate-slides` | AI slide content | JWT | Quota |
| `generate-slides-stream` | Streaming AI generation | JWT | Quota |
| `improve-content` | AI content enhancement | No | No |
| `search-images` | Pixabay image search | No | No |
| `create-checkout` | Stripe checkout session | JWT | No |
| `check-subscription` | Verify subscription | JWT | No |
| `customer-portal` | Stripe billing portal | JWT | No |
| `billing-history` | User billing history | JWT | No |
| `stripe-webhook` | Stripe event handler | Webhook | No |
| `send-contact` | Contact form | No | No |

---

## 🔐 Authentication Functions

### admin-setup

Creates the first admin account. Rate-limited by IP.

**Endpoint:** `POST /functions/v1/admin-setup`

**Auth:** None (rate-limited)

**Request Body:**
```json
{
  "action": "check" | "create",
  "email": "admin@example.com",
  "password": "securepassword",
  "displayName": "Admin User"
}
```

**Response (check):**
```json
{
  "adminExists": false
}
```

**Response (create):**
```json
{
  "success": true,
  "message": "Admin account created successfully",
  "userId": "uuid"
}
```

---

### admin-settings

Get, set, or delete admin configuration values.

**Endpoint:** `POST /functions/v1/admin-settings`

**Auth:** JWT + Admin role required

**Request Body:**
```json
{
  "action": "get" | "set" | "delete",
  "key": "setting_key",
  "value": "setting_value"
}
```

**Response (get):**
```json
{
  "DEEPSEEK_API_KEY": "sk-...",
  "PIXABAY_API_KEY": "12345..."
}
```

---

### admin-users

List, update, or manage users.

**Endpoint:** `POST /functions/v1/admin-users`

**Auth:** JWT + Admin role required

**Request Body:**
```json
{
  "action": "list" | "update" | "delete",
  "userId": "uuid",
  "updates": {
    "plan_type": "pro",
    "credits_limit": 100
  }
}
```

---

## 🤖 AI Generation Functions

### generate-outline

Generates a presentation outline from a topic.

**Endpoint:** `POST /functions/v1/generate-outline`

**Auth:** JWT required, quota checked

**Request Body:**
```json
{
  "prompt": "Introduction to Machine Learning",
  "slideCount": 8,
  "style": "professional"
}
```

**Response:**
```json
{
  "title": "Introduction to Machine Learning",
  "slides": [
    {
      "title": "What is Machine Learning?",
      "content": "Key points about ML...",
      "notes": "Speaker notes..."
    }
  ]
}
```

---

### generate-slides

Generates complete slide content from an outline.

**Endpoint:** `POST /functions/v1/generate-slides`

**Auth:** JWT required, quota checked

**Request Body:**
```json
{
  "outline": {
    "title": "Presentation Title",
    "slides": [...]
  },
  "template": "corporate",
  "style": "professional"
}
```

**Response:**
```json
{
  "slides": [
    {
      "type": "title",
      "title": "Slide Title",
      "subtitle": "Subtitle",
      "content": "Content...",
      "bullets": ["Point 1", "Point 2"]
    }
  ]
}
```

---

### generate-slides-stream

Streaming version of slide generation.

**Endpoint:** `POST /functions/v1/generate-slides-stream`

**Auth:** JWT required, quota checked

**Request Body:**
```json
{
  "prompt": "Topic",
  "slideCount": 8,
  "template": "corporate"
}
```

**Response:** Server-Sent Events (SSE) stream

---

### improve-content

Improves/enhances text content using AI.

**Endpoint:** `POST /functions/v1/improve-content`

**Auth:** None

**Request Body:**
```json
{
  "content": "Text to improve",
  "type": "professional" | "engaging" | "simplify" | "expand" | "title",
  "context": "Optional context"
}
```

**Response:**
```json
{
  "improved": "Enhanced text content..."
}
```

---

## 💳 Payment Functions

### create-checkout

Creates a Stripe checkout session.

**Endpoint:** `POST /functions/v1/create-checkout`

**Auth:** JWT required

**Request Body:**
```json
{
  "priceId": "price_xxx",
  "couponId": "COUPON10"
}
```

**Response:**
```json
{
  "url": "https://checkout.stripe.com/..."
}
```

---

### check-subscription

Verifies user's subscription status.

**Endpoint:** `POST /functions/v1/check-subscription`

**Auth:** JWT required

**Response:**
```json
{
  "subscribed": true,
  "plan_type": "pro",
  "credits_limit": 100,
  "credits_used": 5,
  "subscription_end": "2025-07-26T00:00:00Z"
}
```

---

### customer-portal

Creates a Stripe customer portal session.

**Endpoint:** `POST /functions/v1/customer-portal`

**Auth:** JWT required

**Response:**
```json
{
  "url": "https://billing.stripe.com/..."
}
```

---

### billing-history

Retrieves user's billing history.

**Endpoint:** `POST /functions/v1/billing-history`

**Auth:** JWT required

**Response:**
```json
{
  "invoices": [...],
  "payments": [...]
}
```

---

### stripe-webhook

Handles Stripe webhook events.

**Endpoint:** `POST /functions/v1/stripe-webhook`

**Auth:** Stripe webhook signature

**Events Handled:**
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `checkout.session.completed`
- `invoice.payment_succeeded`
- `invoice.payment_failed`

---

## 🔧 Utility Functions

### search-images

Searches Pixabay for images.

**Endpoint:** `POST /functions/v1/search-images`

**Auth:** None

**Request Body:**
```json
{
  "query": "business meeting",
  "page": 1,
  "perPage": 20
}
```

**Response:**
```json
{
  "images": [
    {
      "id": "123",
      "previewURL": "...",
      "webformatURL": "...",
      "largeImageURL": "...",
      "user": "photographer"
    }
  ],
  "total": 500
}
```

---

### send-contact

Submits a contact form message.

**Endpoint:** `POST /functions/v1/send-contact`

**Auth:** None

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "subject": "Question about pricing",
  "message": "I have a question..."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Message sent successfully"
}
```

---

## 📁 Function File Structure

```
supabase/functions/
├── admin-setup/
│   └── index.ts
├── admin-settings/
│   └── index.ts
├── admin-users/
│   └── index.ts
├── generate-outline/
│   └── index.ts
├── generate-slides/
│   └── index.ts
├── generate-slides-stream/
│   └── index.ts
├── improve-content/
│   └── index.ts
├── search-images/
│   └── index.ts
├── create-checkout/
│   └── index.ts
├── check-subscription/
│   └── index.ts
├── customer-portal/
│   └── index.ts
├── billing-history/
│   └── index.ts
├── stripe-webhook/
│   └── index.ts
└── send-contact/
    └── index.ts
```

---

## 🔑 Environment Variables

All functions have access to these environment variables:

| Variable | Description |
|----------|-------------|
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key |
| `DEEPSEEK_API_KEY` | DeepSeek API key |
| `STRIPE_SECRET_KEY` | Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook secret |
| `PIXABAY_API_KEY` | Pixabay API key |

---

## 🧪 Testing Functions

### Using cURL

```bash
# Test generate-outline
curl -X POST \
  'https://YOUR_PROJECT.supabase.co/functions/v1/generate-outline' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{"prompt": "Test topic", "slideCount": 5}'

# Test search-images (no auth)
curl -X POST \
  'https://YOUR_PROJECT.supabase.co/functions/v1/search-images' \
  -H 'Content-Type: application/json' \
  -d '{"query": "business", "page": 1}'
```

### Using JavaScript

```typescript
import { supabase } from '@/integrations/supabase/client';

// Invoke function
const { data, error } = await supabase.functions.invoke('generate-outline', {
  body: {
    prompt: 'Test topic',
    slideCount: 5
  }
});
```

---

## ⚠️ Error Handling

All functions return errors in this format:

```json
{
  "error": "Error message description"
}
```

Common HTTP status codes:
- `200` - Success
- `400` - Bad request (invalid input)
- `401` - Unauthorized (missing/invalid JWT)
- `403` - Forbidden (insufficient permissions)
- `429` - Rate limited
- `500` - Internal server error
