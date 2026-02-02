# 🚀 Deployment Checklist

> Step-by-step guide to launch your AI presentation SaaS

---

## 📋 Overview

| Phase | Tasks | Time |
|-------|-------|------|
| Pre-Launch | Setup & Configuration | 1-2 hours |
| Launch | Go Live | 30 minutes |
| Post-Launch | Verification & Monitoring | 30 minutes |

---

## 🔧 Phase 1: Pre-Launch Setup

### 1.1 Database Setup

- [ ] Verify Supabase project is connected
- [ ] All tables exist (run verification query)
  ```sql
  SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';
  ```
- [ ] All functions exist
  ```sql
  SELECT routine_name FROM information_schema.routines WHERE routine_schema = 'public';
  ```
- [ ] RLS policies are enabled
  ```sql
  SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public';
  ```
- [ ] Storage bucket exists (`slide-images`)

### 1.2 Secrets Configuration

- [ ] `DEEPSEEK_API_KEY` - AI generation
- [ ] `STRIPE_SECRET_KEY` - Payment processing
- [ ] `STRIPE_WEBHOOK_SECRET` - Webhook verification
- [ ] `PIXABAY_API_KEY` - Image search (optional)

**Verify secrets:**
1. Go to Cloud > Secrets
2. Confirm all required secrets have values

### 1.3 Stripe Configuration

- [ ] Stripe account created
- [ ] Products created:
  - [ ] Pro Plan product
  - [ ] Enterprise Plan product
- [ ] Prices created (monthly recurring)
  - [ ] Pro Plan price (`price_xxx`)
  - [ ] Enterprise Plan price (`price_xxx`)
- [ ] Webhook endpoint created
  - [ ] URL: `https://YOUR_PROJECT.supabase.co/functions/v1/stripe-webhook`
  - [ ] Events: subscription.created, updated, deleted, checkout.completed
- [ ] Webhook secret copied and added

### 1.4 Admin Account

- [ ] Sign up with admin email at `/auth`
- [ ] Navigate to `/admin-setup`
- [ ] Enter setup password (`admin123`)
- [ ] Verify admin access at `/admin`
- [ ] **IMPORTANT:** Change setup password in code for production

### 1.5 Admin Panel Configuration

- [ ] **Branding Tab**
  - [ ] App name set
  - [ ] Logo uploaded/linked
  - [ ] Colors configured
  
- [ ] **SEO Tab**
  - [ ] Meta title set
  - [ ] Meta description set
  - [ ] Site URL set to your domain
  - [ ] OG image configured
  
- [ ] **Homepage Tab**
  - [ ] Hero content customized
  - [ ] Stats updated
  
- [ ] **Pricing Tab**
  - [ ] Pro plan configured
  - [ ] Enterprise plan configured
  - [ ] Stripe Price IDs entered
  - [ ] Features listed
  
- [ ] **Content Tab**
  - [ ] Testimonials added
  - [ ] FAQ questions added
  - [ ] Features described
  
- [ ] **Pages Tab**
  - [ ] About page content
  - [ ] Contact information

### 1.6 SEO Files

- [ ] `public/robots.txt` - Update sitemap URL
- [ ] `public/sitemap.xml` - Update all URLs to your domain
- [ ] `index.html` - Update canonical URL and OG tags

### 1.7 Test Payment Flow

- [ ] Create test user account
- [ ] Go to `/pricing`
- [ ] Click "Subscribe" on Pro plan
- [ ] Complete checkout with test card (`4242 4242 4242 4242`)
- [ ] Verify:
  - [ ] Webhook received in Stripe dashboard
  - [ ] User plan updated to "pro"
  - [ ] Credits increased to 100
  - [ ] Can generate presentations
- [ ] Test subscription management:
  - [ ] Access billing portal
  - [ ] Cancel subscription
  - [ ] Verify downgrade to free

### 1.8 Test Core Features

- [ ] User registration works
- [ ] User login works
- [ ] Presentation generation works
- [ ] Image search works
- [ ] PDF export works
- [ ] PowerPoint export works
- [ ] Presentation mode works
- [ ] Save/load presentations works
- [ ] Contact form works

---

## 🎯 Phase 2: Launch

### 2.1 Switch to Live Mode

- [ ] Toggle Stripe to **Live mode**
- [ ] Create live products/prices (or copy from test)
- [ ] Create live webhook endpoint
- [ ] Update secrets:
  - [ ] `STRIPE_SECRET_KEY` → live key (`sk_live_xxx`)
  - [ ] `STRIPE_WEBHOOK_SECRET` → live webhook secret
- [ ] Update Admin Panel with live Price IDs

### 2.2 Domain Configuration

- [ ] Connect custom domain in Lovable settings
- [ ] Configure DNS records as instructed
- [ ] Wait for SSL certificate provisioning
- [ ] Update all domain references:
  - [ ] Admin Panel > SEO > Site URL
  - [ ] `public/robots.txt`
  - [ ] `public/sitemap.xml`
  - [ ] `index.html` canonical URL

### 2.3 Publish

- [ ] Click "Publish" in Lovable
- [ ] Click "Update" to deploy changes
- [ ] Wait for deployment to complete
- [ ] Verify site loads on custom domain

### 2.4 Security Hardening

- [ ] Change admin setup password in code
- [ ] Remove or disable `/admin-setup` after first admin
- [ ] Review RLS policies
- [ ] Enable email confirmation (optional)
  - [ ] Go to Supabase Auth settings
  - [ ] Enable "Confirm email"

---

## ✅ Phase 3: Post-Launch Verification

### 3.1 Functional Testing

- [ ] Homepage loads correctly
- [ ] All pages accessible
- [ ] User registration works
- [ ] User login works
- [ ] Password reset works
- [ ] Presentation generation works
- [ ] Payment flow works (do a $1 test if needed)
- [ ] Admin panel accessible

### 3.2 SEO Verification

- [ ] Check canonical URLs with browser dev tools
- [ ] Test with [Google Rich Results Test](https://search.google.com/test/rich-results)
- [ ] Verify social sharing preview with [OpenGraph.xyz](https://www.opengraph.xyz/)
- [ ] Submit sitemap to Google Search Console

### 3.3 Monitoring Setup

- [ ] Set up Stripe webhook monitoring (email alerts for failures)
- [ ] Monitor Supabase function logs
- [ ] Set up error tracking (optional: Sentry, LogRocket)
- [ ] Configure uptime monitoring (optional: UptimeRobot)

### 3.4 Performance Check

- [ ] Test page load speed with [PageSpeed Insights](https://pagespeed.web.dev/)
- [ ] Check mobile responsiveness
- [ ] Verify all images load correctly
- [ ] Test on different browsers (Chrome, Firefox, Safari)

---

## 📊 Post-Launch Maintenance

### Daily
- [ ] Check Stripe webhook events for failures
- [ ] Review any error logs

### Weekly
- [ ] Check user signups and conversions
- [ ] Review contact form submissions
- [ ] Monitor API usage/costs

### Monthly
- [ ] Review revenue and churn
- [ ] Rotate API keys if needed
- [ ] Update content and testimonials
- [ ] Check for dependency updates

---

## 🆘 Troubleshooting Quick Reference

| Issue | Solution |
|-------|----------|
| Blank page on load | Check console for JS errors |
| Login not working | Verify Supabase auth settings |
| Payments failing | Check Stripe webhook logs |
| AI generation failing | Verify DEEPSEEK_API_KEY |
| Images not loading | Check Pixabay API key |
| Admin panel 403 | Verify user has admin role |
| Webhook events failing | Check webhook secret matches |

---

## 🔗 Useful Links

| Resource | URL |
|----------|-----|
| Stripe Dashboard | https://dashboard.stripe.com |
| Supabase Dashboard | https://supabase.com/dashboard |
| DeepSeek Platform | https://platform.deepseek.com |
| Pixabay API | https://pixabay.com/api/docs |
| Google Search Console | https://search.google.com/search-console |
| PageSpeed Insights | https://pagespeed.web.dev |

---

## 📝 Launch Day Checklist Summary

```
□ All secrets configured
□ Stripe live mode enabled
□ Domain connected and verified
□ Admin panel fully configured
□ Test payment successful
□ All core features working
□ SEO verified
□ Published and deployed
```

**🎉 Congratulations! Your SaaS is live!**
