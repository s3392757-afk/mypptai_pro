import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';

const CACHE_KEY = 'site_settings_cache';
const CACHE_VERSION = 1;

interface CachedData {
  version: number;
  settings: SiteSettings;
  timestamp: number;
}

// Helper to get cached settings from localStorage
const getCachedSettings = (): SiteSettings | null => {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;
    
    const parsed: CachedData = JSON.parse(cached);
    if (parsed.version !== CACHE_VERSION) return null;
    
    return parsed.settings;
  } catch {
    return null;
  }
};

// Helper to save settings to localStorage
const setCachedSettings = (settings: SiteSettings) => {
  try {
    const data: CachedData = {
      version: CACHE_VERSION,
      settings,
      timestamp: Date.now(),
    };
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch (err) {
    console.warn('Failed to cache settings:', err);
  }
};

export interface SiteSettings {
  // Branding
  app_name: string;
  tagline: string;
  support_email: string;
  logo_url: string;
  favicon_url: string; // New: custom favicon
  primary_color: string;
  use_gradient: boolean;
  social_links: {
    twitter: string;
    linkedin: string;
    github: string;
    youtube: string;
  };
  
  // SEO
  meta_title: string;
  meta_description: string;
  og_image: string;
  twitter_handle: string;
  analytics_id: string;
  seo_keywords: string;
  site_url: string; // Base URL for sitemap/canonical
  
  // Homepage
  hero_headline: string;
  hero_subheadline: string;
  hero_badge: string;
  stats: {
    users: string;
    slides: string;
    rating: string;
  };
  cta_headline: string;
  cta_subheadline: string;
  
  // Pricing
  pro_price_id: string;
  pro_display_price: number;
  pro_credits: number;
  pro_features: string[];
  enterprise_price_id: string;
  enterprise_display_price: number;
  enterprise_credits: number;
  enterprise_features: string[];
  
  // Content
  testimonials: Array<{
    name: string;
    role: string;
    company: string;
    avatar: string;
    content: string;
    rating: number;
  }>;
  faq: Array<{
    question: string;
    answer: string;
  }>;
  features: Array<{
    icon: string;
    title: string;
    description: string;
  }>;
  how_it_works: Array<{
    step: number;
    icon: string;
    title: string;
    description: string;
  }>;

  // Announcement Bar
  announcement_enabled: boolean;
  announcement_text: string;
  announcement_link_text: string;
  announcement_link_url: string;
  announcement_bg_gradient: string;
  announcement_dismissible: boolean;
  announcement_countdown_end: string; // ISO date string for countdown end

  // Authentication
  google_auth_enabled: boolean;
}

const defaultSettings: SiteSettings = {
  app_name: 'SlideAI',
  tagline: 'Create Stunning Presentations with AI',
  support_email: 'support@example.com',
  logo_url: '',
  favicon_url: '',
  primary_color: '#7c3aed',
  use_gradient: true,
  social_links: { twitter: '', linkedin: '', github: '', youtube: '' },
  
  meta_title: 'SlideAI - AI Presentation Maker | Create Stunning Slides with AI | Free PPT Generator',
  meta_description: 'Create professional presentations in seconds with AI. Best alternative to SlidePlayer, SlideShare & Scribd. Free AI PPT maker, slide generator & PowerPoint creator.',
  og_image: '',
  twitter_handle: '',
  analytics_id: '',
  seo_keywords: 'pptai, ai presentation maker, ai slide generator, slideplayer alternative, slideshare alternative, scribd presentation, ai ppt maker, presentation ai, free ai presentation, ai slideshow maker, powerpoint ai, ai deck generator',
  site_url: '',
  
  hero_headline: 'Create Stunning Presentations with AI',
  hero_subheadline: 'Transform your ideas into professional presentations in seconds. Our AI understands your content and designs beautiful slides automatically.',
  hero_badge: '✨ AI-Powered Presentation Generator',
  stats: { users: '10K+', slides: '500K+', rating: '4.9' },
  cta_headline: 'Ready to Create Amazing Presentations?',
  cta_subheadline: 'Join thousands of users who trust SlideAI for their presentations',
  
  pro_price_id: 'price_1Sh49nQsuphRCiS2DXIMj5EQ',
  pro_display_price: 19,
  pro_credits: 100,
  pro_features: ['100 presentations/month', 'All templates', 'HD export quality', 'Priority support', 'Custom branding', 'Team collaboration'],
  enterprise_price_id: 'price_1Sh4A0QsuphRCiS2ITZHxqFj',
  enterprise_display_price: 49,
  enterprise_credits: -1,
  enterprise_features: ['Unlimited presentations', 'All Pro features', 'API access', 'Dedicated support', 'Custom templates', 'SSO integration'],
  
  testimonials: [],
  faq: [],
  features: [],
  how_it_works: [],

  // Announcement Bar defaults
  announcement_enabled: false,
  announcement_text: '🎉 50% OFF for Early Adopters! Use code LAUNCH50',
  announcement_link_text: 'Get Deal',
  announcement_link_url: '/pricing',
  announcement_bg_gradient: 'from-primary via-primary/90 to-violet-600',
  announcement_dismissible: true,
  announcement_countdown_end: '', // Empty means no countdown

  // Authentication defaults
  google_auth_enabled: false,
};

export const useSiteSettings = () => {
  // Initialize with cached settings if available (SWR pattern)
  const cachedSettings = getCachedSettings();
  const [settings, setSettings] = useState<SiteSettings>(cachedSettings || defaultSettings);
  const [loading, setLoading] = useState(!cachedSettings); // Only show loading if no cache
  const [error, setError] = useState<string | null>(null);
  const hasFetched = useRef(false);

  const fetchSettings = useCallback(async (isBackground = false) => {
    try {
      if (!isBackground) {
        setLoading(true);
      }
      
      const { data, error: fetchError } = await supabase
        .from('site_settings')
        .select('category, key, value');

      if (fetchError) throw fetchError;

      if (data && data.length > 0) {
        const newSettings = { ...defaultSettings };
        
        data.forEach((row) => {
          const key = row.key as keyof SiteSettings;
          if (key in newSettings) {
            try {
              // Parse JSONB value
              const parsedValue = typeof row.value === 'string' ? JSON.parse(row.value) : row.value;
              (newSettings as any)[key] = parsedValue;
            } catch {
              (newSettings as any)[key] = row.value;
            }
          }
        });
        
        // Update state and cache
        setSettings(newSettings);
        setCachedSettings(newSettings);
      }
    } catch (err) {
      console.error('Error fetching site settings:', err);
      setError(err instanceof Error ? err.message : 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  }, []);

  const updateSetting = useCallback(async (category: string, key: string, value: any) => {
    try {
      const jsonValue = JSON.stringify(value);
      
      const { error: upsertError } = await supabase
        .from('site_settings')
        .upsert(
          { category, key, value: jsonValue },
          { onConflict: 'category,key' }
        );

      if (upsertError) throw upsertError;

      // Update local state
      setSettings(prev => ({
        ...prev,
        [key]: value,
      }));

      return { success: true };
    } catch (err) {
      console.error('Error updating setting:', err);
      return { success: false, error: err instanceof Error ? err.message : 'Failed to update' };
    }
  }, []);

  const updateMultipleSettings = useCallback(async (updates: Array<{ category: string; key: string; value: any }>) => {
    try {
      const rows = updates.map(({ category, key, value }) => ({
        category,
        key,
        value: JSON.stringify(value),
      }));

      const { error: upsertError } = await supabase
        .from('site_settings')
        .upsert(rows, { onConflict: 'category,key' });

      if (upsertError) throw upsertError;

      // Update local state
      setSettings(prev => {
        const newSettings = { ...prev };
        updates.forEach(({ key, value }) => {
          (newSettings as any)[key] = value;
        });
        return newSettings;
      });

      return { success: true };
    } catch (err) {
      console.error('Error updating settings:', err);
      return { success: false, error: err instanceof Error ? err.message : 'Failed to update' };
    }
  }, []);

  useEffect(() => {
    // If we have cached settings, fetch in background (SWR revalidate)
    // Otherwise, fetch normally
    if (!hasFetched.current) {
      hasFetched.current = true;
      const hasCache = getCachedSettings() !== null;
      fetchSettings(hasCache); // Background fetch if cached
    }
  }, [fetchSettings]);

  return {
    settings,
    loading,
    error,
    updateSetting,
    updateMultipleSettings,
    refetch: fetchSettings,
  };
};

// Singleton for use across components without re-fetching
let cachedSettings: SiteSettings | null = null;
let cachePromise: Promise<SiteSettings> | null = null;

export const getSiteSettings = async (): Promise<SiteSettings> => {
  if (cachedSettings) return cachedSettings;
  
  if (cachePromise) return cachePromise;
  
  cachePromise = (async () => {
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('category, key, value');

      if (error) throw error;

      const settings = { ...defaultSettings };
      
      if (data) {
        data.forEach((row) => {
          const key = row.key as keyof SiteSettings;
          if (key in settings) {
            try {
              const parsedValue = typeof row.value === 'string' ? JSON.parse(row.value) : row.value;
              (settings as any)[key] = parsedValue;
            } catch {
              (settings as any)[key] = row.value;
            }
          }
        });
      }
      
      cachedSettings = settings;
      return settings;
    } catch (err) {
      console.error('Error fetching site settings:', err);
      return defaultSettings;
    }
  })();
  
  return cachePromise;
};

export const invalidateSettingsCache = () => {
  cachedSettings = null;
  cachePromise = null;
};
