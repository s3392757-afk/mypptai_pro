# 🎨 Customization & White-Label Guide

> How to customize branding, content, and design

---

## 📋 Table of Contents

1. [Admin Panel Settings](#admin-panel-settings)
2. [Code-Based Customization](#code-based-customization)
3. [SEO Configuration](#seo-configuration)
4. [Template Customization](#template-customization)
5. [AI Prompt Customization](#ai-prompt-customization)
6. [Email & Notifications](#email--notifications)

---

## 🎛️ Admin Panel Settings

Access at `/admin` after logging in as admin.

### Branding Tab

| Setting | Description | Example |
|---------|-------------|---------|
| **App Name** | Site title | "MyPPTAI" |
| **Tagline** | Short description | "AI Presentations Made Easy" |
| **Logo URL** | Logo image URL | "/logo.png" |
| **Primary Color** | Main brand color | "#7c3aed" (purple) |
| **Secondary Color** | Accent color | "#a855f7" |

### SEO Tab

| Setting | Description |
|---------|-------------|
| **Meta Title** | Browser tab title |
| **Meta Description** | Search result description |
| **Site URL** | Your domain (e.g., `https://mypptai.pro`) |
| **OG Image** | Social sharing image |
| **Keywords** | SEO keywords |

### Homepage Tab

| Setting | Description |
|---------|-------------|
| **Hero Title** | Main headline |
| **Hero Subtitle** | Supporting text |
| **Hero CTA** | Call-to-action button text |
| **Stats** | Numbers to display (users, presentations, etc.) |

### Pricing Tab

| Setting | Pro Plan | Enterprise Plan |
|---------|----------|-----------------|
| **Name** | Plan display name | Plan display name |
| **Price** | Monthly price | Monthly price |
| **Credits** | Monthly limit | "Unlimited" |
| **Features** | Feature list | Feature list |
| **Stripe Price ID** | `price_xxx` | `price_xxx` |

### Content Tab

| Setting | Description |
|---------|-------------|
| **Testimonials** | Customer reviews (name, role, quote, avatar) |
| **FAQ** | Questions and answers |
| **Features** | Feature cards (icon, title, description) |

### Pages Tab

| Setting | Description |
|---------|-------------|
| **About Page** | Company information |
| **Contact Page** | Contact details, office address |

---

## 💻 Code-Based Customization

### Colors & Theme

**File:** `src/index.css`

```css
:root {
  /* Primary brand color */
  --primary: 262 83% 58%;
  --primary-foreground: 0 0% 100%;
  
  /* Accent colors */
  --accent: 262 83% 90%;
  --accent-foreground: 262 83% 20%;
  
  /* Background */
  --background: 0 0% 100%;
  --foreground: 222 47% 11%;
  
  /* Add custom colors */
  --brand-gradient: linear-gradient(135deg, #7c3aed 0%, #a855f7 100%);
}
```

**File:** `tailwind.config.ts`

```typescript
export default {
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        // Add custom colors
        brand: {
          50: "#faf5ff",
          500: "#7c3aed",
          600: "#6d28d9",
        },
      },
    },
  },
};
```

### Fonts

**File:** `index.html`

```html
<!-- Add Google Fonts -->
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
```

**File:** `tailwind.config.ts`

```typescript
fontFamily: {
  sans: ["Inter", "system-ui", "sans-serif"],
  heading: ["Poppins", "sans-serif"],
},
```

### Logo

1. Replace `/public/favicon.svg`
2. Replace `/public/og-image.png`
3. Update logo URL in Admin Panel > Branding

---

## 🔍 SEO Configuration

### Meta Tags

**File:** `index.html`

Update default meta tags:

```html
<title>Your App Name - AI Presentations</title>
<meta name="description" content="Your description here">
<meta property="og:title" content="Your App Name">
<meta property="og:image" content="https://yourdomain.com/og-image.png">
```

### Sitemap

**File:** `public/sitemap.xml`

Update with your domain:

```xml
<url>
  <loc>https://yourdomain.com/</loc>
  <lastmod>2025-06-26</lastmod>
</url>
```

### Robots.txt

**File:** `public/robots.txt`

```txt
Sitemap: https://yourdomain.com/sitemap.xml
```

---

## 📊 Template Customization

### Slide Templates

**File:** `src/lib/templates.ts`

Each template defines:

```typescript
{
  id: 'corporate',
  name: 'Corporate',
  description: 'Professional business presentations',
  thumbnail: '/templates/corporate.png',
  styles: {
    background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)',
    titleColor: '#ffffff',
    textColor: '#e2e8f0',
    accentColor: '#60a5fa',
  },
}
```

### Add New Template

1. Create thumbnail image
2. Add template definition to `templates.ts`
3. Define color scheme and fonts

---

## 🤖 AI Prompt Customization

### Outline Generation

**File:** `supabase/functions/generate-outline/index.ts`

Modify the system prompt:

```typescript
const systemPrompt = `You are a professional presentation expert.
Create engaging outlines that are:
- Clear and structured
- Focused on key points
- Easy to understand

Additional instructions:
- ${customInstructions}
`;
```

### Slide Content Generation

**File:** `supabase/functions/generate-slides/index.ts`

Customize content style:

```typescript
const systemPrompt = `Generate slide content that is:
- Professional and concise
- Uses bullet points effectively
- Includes speaker notes

Style: ${selectedStyle}
`;
```

### Content Improvement

**File:** `supabase/functions/improve-content/index.ts`

Add improvement styles:

```typescript
const prompts = {
  professional: 'Rewrite in formal business language',
  casual: 'Rewrite in friendly, conversational tone',
  technical: 'Add technical depth and precision',
  // Add custom styles
  sales: 'Rewrite to be persuasive and action-oriented',
};
```

---

## 📧 Email & Notifications

### Stripe Email Receipts

Configure in Stripe Dashboard:
1. Go to **Settings** → **Emails**
2. Customize receipt template
3. Add your logo and branding

### Email Templates

Create custom transactional emails:
1. Go to Supabase Dashboard
2. **Authentication** → **Email Templates**
3. Customize:
   - Confirm signup
   - Reset password
   - Magic link

### Toast Notifications

**File:** `src/components/ui/sonner.tsx`

Customize notification style:

```typescript
<Toaster
  position="top-right"
  toastOptions={{
    style: {
      background: 'hsl(var(--background))',
      color: 'hsl(var(--foreground))',
      border: '1px solid hsl(var(--border))',
    },
  }}
/>
```

---

## 🌐 Domain & Branding Checklist

- [ ] Update `index.html` meta tags
- [ ] Update `public/robots.txt`
- [ ] Update `public/sitemap.xml`
- [ ] Replace `public/favicon.svg`
- [ ] Replace `public/og-image.png`
- [ ] Configure Admin Panel > Branding
- [ ] Configure Admin Panel > SEO
- [ ] Update Stripe receipt emails
- [ ] Update Supabase email templates
- [ ] Test social sharing preview

---

## 🎯 Quick Rebrand Steps

1. **Change Name**
   - Admin Panel > Branding > App Name
   - Update `index.html` title

2. **Change Colors**
   - Admin Panel > Branding > Colors
   - Or edit `src/index.css` for deeper changes

3. **Change Logo**
   - Upload new logo
   - Update Admin Panel > Branding > Logo URL
   - Replace `public/favicon.svg`

4. **Change Domain**
   - Update Admin Panel > SEO > Site URL
   - Update `public/sitemap.xml`
   - Update `public/robots.txt`
   - Update `index.html` canonical URL

5. **Publish Changes**
   - Click "Update" in publish dialog
   - Test all pages
   - Verify SEO with [Google Rich Results Test](https://search.google.com/test/rich-results)
