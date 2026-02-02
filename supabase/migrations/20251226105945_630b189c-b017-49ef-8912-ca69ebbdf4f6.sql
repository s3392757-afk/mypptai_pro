-- Create site_settings table for admin-configurable content
CREATE TABLE public.site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL,
  key TEXT NOT NULL,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by UUID REFERENCES auth.users(id),
  UNIQUE(category, key)
);

-- Enable RLS
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Public read access for site settings (needed for homepage)
CREATE POLICY "Anyone can view site settings"
ON public.site_settings
FOR SELECT
USING (true);

-- Only admins can modify site settings
CREATE POLICY "Admins can manage site settings"
ON public.site_settings
FOR ALL
USING (public.has_role(auth.uid(), 'admin'::app_role));

-- Trigger for updated_at
CREATE TRIGGER update_site_settings_updated_at
BEFORE UPDATE ON public.site_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Seed default settings
INSERT INTO public.site_settings (category, key, value) VALUES
-- Branding
('branding', 'app_name', '"SlideAI"'),
('branding', 'tagline', '"Create Stunning Presentations with AI"'),
('branding', 'support_email', '"support@slideai.com"'),
('branding', 'logo_url', '""'),
('branding', 'primary_color', '"#7c3aed"'),
('branding', 'social_links', '{"twitter": "", "linkedin": "", "github": "", "youtube": ""}'),

-- SEO
('seo', 'meta_title', '"SlideAI - Create Stunning Presentations with AI"'),
('seo', 'meta_description', '"Transform your ideas into professional presentations in seconds with AI-powered slide generation"'),
('seo', 'og_image', '""'),
('seo', 'twitter_handle', '""'),
('seo', 'analytics_id', '""'),

-- Homepage
('homepage', 'hero_headline', '"Create Stunning Presentations with AI"'),
('homepage', 'hero_subheadline', '"Transform your ideas into professional presentations in seconds. Our AI understands your content and designs beautiful slides automatically."'),
('homepage', 'hero_badge', '"✨ AI-Powered Presentation Generator"'),
('homepage', 'stats', '{"users": "10K+", "slides": "500K+", "rating": "4.9"}'),
('homepage', 'cta_headline', '"Ready to Create Amazing Presentations?"'),
('homepage', 'cta_subheadline', '"Join thousands of users who trust SlideAI for their presentations"'),

-- Pricing
('pricing', 'pro_price_id', '"price_1Sh49nQsuphRCiS2DXIMj5EQ"'),
('pricing', 'pro_display_price', '19'),
('pricing', 'pro_credits', '100'),
('pricing', 'pro_features', '["100 presentations/month", "All templates", "HD export quality", "Priority support", "Custom branding", "Team collaboration"]'),
('pricing', 'enterprise_price_id', '"price_1Sh4A0QsuphRCiS2ITZHxqFj"'),
('pricing', 'enterprise_display_price', '49'),
('pricing', 'enterprise_credits', '-1'),
('pricing', 'enterprise_features', '["Unlimited presentations", "All Pro features", "API access", "Dedicated support", "Custom templates", "SSO integration"]'),

-- Testimonials
('content', 'testimonials', '[
  {"name": "Sarah Johnson", "role": "Marketing Director", "company": "TechCorp", "avatar": "SJ", "content": "SlideAI has transformed how our team creates presentations. What used to take hours now takes minutes.", "rating": 5},
  {"name": "Michael Chen", "role": "Startup Founder", "company": "InnovateLab", "avatar": "MC", "content": "The AI understands exactly what I need. The presentations look professional and engaging every time.", "rating": 5},
  {"name": "Emily Rodriguez", "role": "Sales Manager", "company": "GlobalSales", "avatar": "ER", "content": "Our sales team loves it. We can create customized pitch decks in no time.", "rating": 5},
  {"name": "David Kim", "role": "Professor", "company": "State University", "avatar": "DK", "content": "Perfect for creating lecture materials. The AI suggestions are incredibly helpful.", "rating": 5},
  {"name": "Lisa Thompson", "role": "Consultant", "company": "Strategy Plus", "avatar": "LT", "content": "I recommend SlideAI to all my clients. It''s a game-changer for business presentations.", "rating": 5},
  {"name": "James Wilson", "role": "Product Manager", "company": "TechStart", "avatar": "JW", "content": "The template variety and AI customization options are exactly what we needed.", "rating": 5}
]'),

-- FAQ
('content', 'faq', '[
  {"question": "How does SlideAI work?", "answer": "Simply enter your topic or paste your content, and our AI will analyze it to create a professional presentation. You can then customize the slides, change templates, and export in various formats."},
  {"question": "Can I edit the generated presentations?", "answer": "Absolutely! Every element of your presentation is fully editable. You can modify text, change layouts, swap images, and adjust colors to match your brand."},
  {"question": "What export formats are available?", "answer": "You can export your presentations as PowerPoint (PPTX), PDF, or share them directly via a link. We''re constantly adding more export options based on user feedback."},
  {"question": "Is my content secure?", "answer": "Yes, we take security seriously. All data is encrypted in transit and at rest. We never share your content with third parties, and you can delete your presentations at any time."},
  {"question": "Can I use my own branding?", "answer": "Pro and Enterprise users can upload custom logos, set brand colors, and create custom templates that match their organization''s visual identity."},
  {"question": "What if I need help?", "answer": "We offer email support for all users, with priority support for Pro subscribers. Enterprise customers get dedicated account managers and 24/7 support."}
]'),

-- Features
('content', 'features', '[
  {"icon": "Wand2", "title": "AI-Powered Generation", "description": "Transform any topic into a complete presentation with our advanced AI that understands context and creates relevant content."},
  {"icon": "Layout", "title": "Professional Templates", "description": "Choose from dozens of professionally designed templates that adapt to your content and brand guidelines."},
  {"icon": "Zap", "title": "Lightning Fast", "description": "Generate complete presentations in seconds, not hours. Focus on your message while we handle the design."},
  {"icon": "Download", "title": "Easy Export", "description": "Download your presentations in multiple formats including PowerPoint, PDF, and shareable web links."},
  {"icon": "Palette", "title": "Full Customization", "description": "Edit every element of your slides. Change colors, fonts, layouts, and images to match your vision."},
  {"icon": "Shield", "title": "Enterprise Security", "description": "Bank-level encryption, SSO integration, and compliance with major security standards for peace of mind."}
]');