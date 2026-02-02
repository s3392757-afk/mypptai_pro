import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Save, Loader2, HelpCircle, ExternalLink, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useSiteSettings, invalidateSettingsCache } from '@/hooks/useSiteSettings';
import ImageUpload from './ImageUpload';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Alert, AlertDescription } from '@/components/ui/alert';

const FieldLabel = ({ label, tooltip }: { label: string; tooltip: string }) => (
  <div className="flex items-center gap-1.5 mb-2">
    <label className="text-sm font-medium text-foreground">{label}</label>
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <HelpCircle className="w-3.5 h-3.5 text-muted-foreground cursor-help" />
        </TooltipTrigger>
        <TooltipContent side="right" className="max-w-xs">
          <p className="text-xs">{tooltip}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  </div>
);

const SEOSettings = () => {
  const { settings, loading, updateMultipleSettings } = useSiteSettings();
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    meta_title: '',
    meta_description: '',
    og_image: '',
    twitter_handle: '',
    analytics_id: '',
    seo_keywords: '',
    site_url: '',
  });

  useEffect(() => {
    if (!loading && settings) {
      setFormData({
        meta_title: settings.meta_title,
        meta_description: settings.meta_description,
        og_image: settings.og_image,
        twitter_handle: settings.twitter_handle,
        analytics_id: settings.analytics_id,
        seo_keywords: settings.seo_keywords || '',
        site_url: settings.site_url || '',
      });
    }
  }, [loading, settings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const result = await updateMultipleSettings([
        { category: 'seo', key: 'meta_title', value: formData.meta_title },
        { category: 'seo', key: 'meta_description', value: formData.meta_description },
        { category: 'seo', key: 'og_image', value: formData.og_image },
        { category: 'seo', key: 'twitter_handle', value: formData.twitter_handle },
        { category: 'seo', key: 'analytics_id', value: formData.analytics_id },
        { category: 'seo', key: 'seo_keywords', value: formData.seo_keywords },
        { category: 'seo', key: 'site_url', value: formData.site_url },
      ]);

      if (result.success) {
        invalidateSettingsCache();
        toast.success('SEO settings saved successfully');
      } else {
        toast.error('Failed to save settings');
      }
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  const titleLength = formData.meta_title.length;
  const descLength = formData.meta_description.length;

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Info Box */}
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          SEO settings control how your site appears in search engines and when shared on social media.
        </AlertDescription>
      </Alert>

      {/* Site URL - Important for sitemap/canonical */}
      <div className="rounded-xl border border-border/50 bg-card p-6 space-y-5">
        <div>
          <h3 className="font-display text-lg font-semibold text-foreground">Site URL</h3>
          <p className="text-sm text-muted-foreground mt-1">Your domain URL used for sitemap, robots.txt, and canonical URLs</p>
        </div>
        
        <div>
          <FieldLabel 
            label="Site URL" 
            tooltip="Your production domain URL (e.g., https://yourdomain.com). Used for generating sitemap.xml, robots.txt, and canonical URLs. Don't include trailing slash." 
          />
          <Input
            value={formData.site_url}
            onChange={(e) => setFormData(prev => ({ ...prev, site_url: e.target.value.replace(/\/$/, '') }))}
            placeholder="https://yourdomain.com"
          />
          <p className="text-xs text-muted-foreground mt-1">
            After saving, visit <code className="px-1 py-0.5 rounded bg-muted">/sitemap.xml</code> and <code className="px-1 py-0.5 rounded bg-muted">/robots.txt</code> to verify.
          </p>
        </div>
      </div>

      {/* Meta Tags */}
      <div className="rounded-xl border border-border/50 bg-card p-6 space-y-5">
        <div>
          <h3 className="font-display text-lg font-semibold text-foreground">Meta Tags</h3>
          <p className="text-sm text-muted-foreground mt-1">Control how your site appears in search results</p>
        </div>
        
        <div>
          <FieldLabel 
            label="Meta Title" 
            tooltip="Appears in browser tabs and as the main title in search results. Include your primary keyword. Keep under 60 characters." 
          />
          <Input
            value={formData.meta_title}
            onChange={(e) => setFormData(prev => ({ ...prev, meta_title: e.target.value }))}
            placeholder="Your App - Create Amazing Things with AI"
          />
          <p className={`text-xs mt-1 ${titleLength > 60 ? 'text-destructive' : 'text-muted-foreground'}`}>
            {titleLength}/60 characters {titleLength > 60 && '(too long!)'}
          </p>
        </div>

        <div>
          <FieldLabel 
            label="Meta Description" 
            tooltip="The snippet shown below your title in search results. Include your target keyword naturally. Keep under 160 characters." 
          />
          <Textarea
            value={formData.meta_description}
            onChange={(e) => setFormData(prev => ({ ...prev, meta_description: e.target.value }))}
            placeholder="Transform your ideas into professional presentations in seconds with AI-powered slide generation"
            rows={3}
          />
          <p className={`text-xs mt-1 ${descLength > 160 ? 'text-destructive' : 'text-muted-foreground'}`}>
            {descLength}/160 characters {descLength > 160 && '(too long!)'}
          </p>
        </div>

        <div>
          <FieldLabel 
            label="SEO Keywords" 
            tooltip="Target keywords for search engines. Separate with commas. Include terms like your app name, alternatives, and key features." 
          />
          <Textarea
            value={formData.seo_keywords}
            onChange={(e) => setFormData(prev => ({ ...prev, seo_keywords: e.target.value }))}
            placeholder="ai presentation maker, slide generator, pptai, slideshare alternative..."
            rows={3}
          />
          <p className="text-xs text-muted-foreground mt-1">
            Comma-separated keywords. Include competitor alternatives and feature-based terms.
          </p>
        </div>
      </div>

      {/* Open Graph Image */}
      <div className="rounded-xl border border-border/50 bg-card p-6 space-y-5">
        <div>
          <h3 className="font-display text-lg font-semibold text-foreground">Social Sharing Image</h3>
          <p className="text-sm text-muted-foreground mt-1">The preview image shown when sharing on social media</p>
        </div>
        
        <div>
          <FieldLabel 
            label="Open Graph Image" 
            tooltip="The preview image shown when your site is shared on Facebook, LinkedIn, Twitter, WhatsApp, and Slack. Recommended: 1200x630px PNG or JPG." 
          />
          <ImageUpload
            value={formData.og_image}
            onChange={(url) => setFormData(prev => ({ ...prev, og_image: url }))}
            label="OG Image"
            recommendedSize="1200x630px"
            folder="seo"
          />
        </div>
      </div>

      {/* Social & Analytics */}
      <div className="rounded-xl border border-border/50 bg-card p-6 space-y-5">
        <div>
          <h3 className="font-display text-lg font-semibold text-foreground">Social & Analytics</h3>
          <p className="text-sm text-muted-foreground mt-1">Twitter cards and Google Analytics tracking</p>
        </div>
        
        <div>
          <FieldLabel 
            label="Twitter Handle" 
            tooltip="Your Twitter username for Twitter Cards. This attributes shared content to your account." 
          />
          <Input
            value={formData.twitter_handle}
            onChange={(e) => setFormData(prev => ({ ...prev, twitter_handle: e.target.value }))}
            placeholder="@yourapp"
          />
        </div>

        <div>
          <FieldLabel 
            label="Google Analytics ID" 
            tooltip="Your Google Analytics 4 Measurement ID. Find this in your GA4 property settings under Data Streams." 
          />
          <Input
            value={formData.analytics_id}
            onChange={(e) => setFormData(prev => ({ ...prev, analytics_id: e.target.value }))}
            placeholder="G-XXXXXXXXXX"
          />
          <p className="text-xs text-muted-foreground mt-1">
            Format: G-XXXXXXXXXX (GA4) or UA-XXXXXXXX-X (Universal)
          </p>
        </div>
      </div>

      {/* Search Result Preview */}
      <div className="rounded-xl border border-border/50 bg-card p-6">
        <h3 className="font-display text-lg font-semibold text-foreground mb-4">Search Result Preview</h3>
        <div className="bg-background border border-border rounded-lg p-4">
          <p className="text-sm text-primary truncate">
            {window.location.origin}
          </p>
          <p className="text-lg text-blue-600 font-medium truncate mt-1">
            {formData.meta_title || 'Your App Title'}
          </p>
          <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
            {formData.meta_description || 'Your meta description will appear here...'}
          </p>
        </div>
      </div>

      {/* Social Share Preview */}
      {formData.og_image && (
        <div className="rounded-xl border border-border/50 bg-card p-6">
          <h3 className="font-display text-lg font-semibold text-foreground mb-4">Social Share Preview</h3>
          <div className="bg-background border border-border rounded-lg overflow-hidden max-w-md">
            <img 
              src={formData.og_image} 
              alt="OG image preview" 
              className="w-full aspect-[1200/630] object-cover"
              onError={(e) => e.currentTarget.style.display = 'none'}
            />
            <div className="p-3">
              <p className="text-xs text-muted-foreground">{window.location.origin}</p>
              <p className="font-medium text-foreground truncate">{formData.meta_title || 'Your App Title'}</p>
              <p className="text-sm text-muted-foreground line-clamp-2">{formData.meta_description || 'Description...'}</p>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center gap-3">
        <Button onClick={handleSave} disabled={saving} className="gap-2">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save SEO Settings
        </Button>
        <a href="https://cards-dev.twitter.com/validator" target="_blank" rel="noopener noreferrer">
          <Button variant="outline" size="sm" className="gap-2">
            <ExternalLink className="w-3 h-3" />
            Test Twitter Card
          </Button>
        </a>
      </div>
    </div>
  );
};

export default SEOSettings;
