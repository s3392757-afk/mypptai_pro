# SlideAI - Setup Guide

Complete setup guide for buyers to customize and deploy your AI presentation SaaS.

## 📋 Prerequisites

- Node.js 18+ installed
- Supabase account (database is auto-provisioned via Lovable Cloud)
- Stripe account for payments
- DeepSeek API key for AI generation
- Pixabay API key for image search (optional)

## 🚀 Quick Start

### 1. Clone & Install

```bash
npm install
npm run dev
```

### 2. Configure Secrets

Add these API keys in the Lovable Cloud dashboard or admin panel:

| Secret | Description | Required |
|--------|-------------|----------|
| `DEEPSEEK_API_KEY` | AI slide content generation | Yes |
| `STRIPE_SECRET_KEY` | Payment processing | Yes |
| `PIXABAY_API_KEY` | Image search for slides | Optional |

### 3. Create First Admin

1. Sign up at `/auth` with your email
2. Navigate to `/admin-setup` 
3. Enter the setup password (default: `admin123` - **change this in production!**)
4. Your account will be granted admin privileges

### 4. Configure Stripe Products

1. Create products in [Stripe Dashboard](https://dashboard.stripe.com/products)
2. Create prices for Pro and Enterprise plans
3. Copy the `price_xxx` IDs
4. Go to Admin > Pricing and enter the Price IDs

**Recommended Stripe Setup:**
- Pro Plan: Monthly subscription, e.g., $19/month
- Enterprise Plan: Monthly subscription, e.g., $49/month

### 5. Customize Branding

In the Admin Panel (`/admin`):

1. **Branding Tab**: Update app name, logo, tagline, colors
2. **SEO Tab**: Set meta title, description, OG image
3. **Homepage Tab**: Customize hero text, stats, CTA
4. **Pricing Tab**: Set plan prices, credits, features
5. **Content Tab**: Edit testimonials, FAQ, features
6. **Pages Tab**: Customize About and Contact pages

## 📁 Environment Variables

These are automatically configured by Lovable Cloud:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_anon_key
```

## 🔒 Security Checklist

- [ ] Change admin setup password in `/admin-setup`
- [ ] Set up proper RLS policies (pre-configured)
- [ ] Enable email confirmation in Supabase Auth
- [ ] Use HTTPS in production
- [ ] Review Stripe webhook endpoints

## 📊 Database Schema

The following tables are auto-created:

| Table | Purpose |
|-------|---------|
| `profiles` | User profiles with credits |
| `presentations` | Saved presentations |
| `site_settings` | Admin-configurable settings |
| `user_roles` | Admin/moderator roles |
| `admin_settings` | API keys storage |
| `contact_messages` | Contact form submissions |

## 🎨 Customization

### Colors

Edit `tailwind.config.ts` and `src/index.css` for:
- Primary color (default: purple)
- Secondary colors
- Gradients

### Templates

Slide templates are in `src/lib/templates.ts`

### AI Prompts

AI generation prompts are in:
- `supabase/functions/generate-outline/index.ts`
- `supabase/functions/generate-slides/index.ts`

## 📦 Deployment

1. Connect GitHub repo to Lovable
2. Click "Publish" in Lovable dashboard
3. Configure custom domain (optional)

## 🆘 Support

- Documentation: Check `/blog` for guides
- Issues: Contact via the Contact page
- Updates: Check `CHANGELOG.md`

## 📝 License

This is a commercial product. Please respect the license terms.
