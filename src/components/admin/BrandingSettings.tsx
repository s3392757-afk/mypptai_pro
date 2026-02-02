import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Save, Loader2, ExternalLink, HelpCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useSiteSettings, invalidateSettingsCache } from '@/hooks/useSiteSettings';
import ImageUpload from './ImageUpload';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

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

// Beautiful color presets for website themes
const colorPresets = [
  { name: 'Electric Violet', value: '#7c3aed', description: 'Modern & Creative' },
  { name: 'Ocean Blue', value: '#0ea5e9', description: 'Professional & Trustworthy' },
  { name: 'Emerald', value: '#10b981', description: 'Fresh & Natural' },
  { name: 'Sunset Orange', value: '#f97316', description: 'Energetic & Bold' },
  { name: 'Rose Pink', value: '#f43f5e', description: 'Vibrant & Friendly' },
  { name: 'Royal Indigo', value: '#6366f1', description: 'Elegant & Premium' },
];

const BrandingSettings = () => {
  const { settings, loading, updateMultipleSettings } = useSiteSettings();
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    app_name: '',
    tagline: '',
    support_email: '',
    logo_url: '',
    favicon_url: '',
    primary_color: '',
    use_gradient: true,
    social_twitter: '',
    social_linkedin: '',
    social_github: '',
    social_youtube: '',
  });

  useEffect(() => {
    if (!loading && settings) {
      setFormData({
        app_name: settings.app_name,
        tagline: settings.tagline,
        support_email: settings.support_email,
        logo_url: settings.logo_url,
        favicon_url: settings.favicon_url || '',
        primary_color: settings.primary_color,
        use_gradient: settings.use_gradient !== false,
        social_twitter: settings.social_links?.twitter || '',
        social_linkedin: settings.social_links?.linkedin || '',
        social_github: settings.social_links?.github || '',
        social_youtube: settings.social_links?.youtube || '',
      });
    }
  }, [loading, settings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const result = await updateMultipleSettings([
        { category: 'branding', key: 'app_name', value: formData.app_name },
        { category: 'branding', key: 'tagline', value: formData.tagline },
        { category: 'branding', key: 'support_email', value: formData.support_email },
        { category: 'branding', key: 'logo_url', value: formData.logo_url },
        { category: 'branding', key: 'favicon_url', value: formData.favicon_url },
        { category: 'branding', key: 'primary_color', value: formData.primary_color },
        { category: 'branding', key: 'use_gradient', value: formData.use_gradient },
        { category: 'branding', key: 'social_links', value: {
          twitter: formData.social_twitter,
          linkedin: formData.social_linkedin,
          github: formData.social_github,
          youtube: formData.social_youtube,
        }},
      ]);

      if (result.success) {
        invalidateSettingsCache();
        toast.success('Branding settings saved! Theme will update across all pages.');
        // Force reload to apply new theme colors globally
        setTimeout(() => {
          window.location.reload();
        }, 500);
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

  return (
    <div className="space-y-6 max-w-2xl">
      {/* App Identity */}
      <div className="rounded-xl border border-border/50 bg-card p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-foreground">App Identity</h3>
          <a href="/" target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline flex items-center gap-1">
            Preview <ExternalLink className="w-3 h-3" />
          </a>
        </div>
        
        <div>
          <FieldLabel 
            label="App Name" 
            tooltip="Displayed in the navbar, footer, browser tab, and all emails. Keep it short and memorable." 
          />
          <Input
            value={formData.app_name}
            onChange={(e) => setFormData(prev => ({ ...prev, app_name: e.target.value }))}
            placeholder="Your App Name"
          />
        </div>

        <div>
          <FieldLabel 
            label="Tagline" 
            tooltip="Appears below the logo in the footer and may be used in meta descriptions. Keep it under 60 characters." 
          />
          <Textarea
            value={formData.tagline}
            onChange={(e) => setFormData(prev => ({ ...prev, tagline: e.target.value }))}
            placeholder="Create Stunning Presentations with AI"
            rows={2}
          />
          <p className="text-xs text-muted-foreground mt-1">{formData.tagline.length}/60 characters</p>
        </div>

        <div>
          <FieldLabel 
            label="Support Email" 
            tooltip="Displayed in the footer and contact page. Users will email this address for support." 
          />
          <Input
            type="email"
            value={formData.support_email}
            onChange={(e) => setFormData(prev => ({ ...prev, support_email: e.target.value }))}
            placeholder="support@yourapp.com"
          />
        </div>
      </div>

      {/* Logo & Favicon */}
      <div className="rounded-xl border border-border/50 bg-card p-6 space-y-5">
        <div>
          <h3 className="font-display text-lg font-semibold text-foreground">Logo & Favicon</h3>
          <p className="text-sm text-muted-foreground mt-1">Upload or provide URLs for your brand assets</p>
        </div>

        <div>
          <FieldLabel 
            label="Logo" 
            tooltip="Your main logo displayed in the navbar and footer. Recommended size: 200x60px. PNG or SVG with transparent background works best." 
          />
          <ImageUpload
            value={formData.logo_url}
            onChange={(url) => setFormData(prev => ({ ...prev, logo_url: url }))}
            label="Logo"
            recommendedSize="200x60px"
            folder="branding"
          />
        </div>

        <div>
          <FieldLabel 
            label="Favicon" 
            tooltip="The small icon shown in browser tabs. Upload a square image (32x32px or 256x256px). PNG, SVG, or ICO format." 
          />
          <ImageUpload
            value={formData.favicon_url}
            onChange={(url) => setFormData(prev => ({ ...prev, favicon_url: url }))}
            label="Favicon"
            recommendedSize="32x32px or 256x256px"
            accept="image/png,image/svg+xml,image/x-icon,image/vnd.microsoft.icon"
            folder="branding"
          />
        </div>
      </div>

      {/* Theme Colors */}
      <div className="rounded-xl border border-border/50 bg-card p-6 space-y-5">
        <div>
          <h3 className="font-display text-lg font-semibold text-foreground">Theme Colors</h3>
          <p className="text-sm text-muted-foreground mt-1">Customize the primary color used throughout the site</p>
        </div>

        <div>
          <FieldLabel 
            label="Primary Color" 
            tooltip="Used for buttons, links, and accent colors throughout the site. Click a preset or enter a custom hex code." 
          />
          <div className="space-y-3">
            {/* Color presets */}
            <div className="grid grid-cols-3 gap-2">
              {colorPresets.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, primary_color: preset.value }))}
                  className={`flex items-center gap-2 p-2 rounded-lg border-2 transition-all ${
                    formData.primary_color === preset.value 
                      ? 'border-foreground bg-muted' 
                      : 'border-border/50 hover:border-border hover:bg-muted/50'
                  }`}
                >
                  <div 
                    className="w-6 h-6 rounded-md flex-shrink-0"
                    style={{ backgroundColor: preset.value }}
                  />
                  <div className="text-left">
                    <p className="text-xs font-medium text-foreground">{preset.name}</p>
                    <p className="text-[10px] text-muted-foreground">{preset.description}</p>
                  </div>
                </button>
              ))}
            </div>
            
            {/* Custom color input */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  value={formData.primary_color}
                  onChange={(e) => setFormData(prev => ({ ...prev, primary_color: e.target.value }))}
                  placeholder="#7c3aed"
                  className="pl-12"
                />
                <input
                  type="color"
                  value={formData.primary_color || '#7c3aed'}
                  onChange={(e) => setFormData(prev => ({ ...prev, primary_color: e.target.value }))}
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded cursor-pointer border-0"
                />
              </div>
              <div 
                className="w-10 h-10 rounded-lg border border-border shadow-sm"
                style={{ backgroundColor: formData.primary_color || '#7c3aed' }}
              />
            </div>
          </div>
        </div>

        {/* Gradient Toggle */}
        <div className="flex items-center justify-between p-4 rounded-lg border border-border/50 bg-muted/30">
          <div className="space-y-1">
            <label className="text-sm font-medium text-foreground">Use Gradient Theme</label>
            <p className="text-xs text-muted-foreground">
              When enabled, buttons and accents use a gradient from primary to a complementary color. 
              When disabled, uses only the solid primary color.
            </p>
          </div>
          <Switch
            checked={formData.use_gradient}
            onCheckedChange={(checked) => setFormData(prev => ({ ...prev, use_gradient: checked }))}
          />
        </div>

        {/* Color Preview */}
        <div className="p-4 rounded-lg border border-border/50 bg-muted/30">
          <p className="text-xs text-muted-foreground mb-3">Button Preview:</p>
          <div className="flex gap-3 flex-wrap">
            <button
              className="px-4 py-2 rounded-lg text-sm font-semibold text-white shadow-lg"
              style={{ 
                background: formData.use_gradient 
                  ? `linear-gradient(135deg, ${formData.primary_color || '#7c3aed'}, ${shiftHue(formData.primary_color || '#7c3aed', 80)})`
                  : formData.primary_color || '#7c3aed'
              }}
            >
              Primary Button
            </button>
            <button
              className="px-4 py-2 rounded-lg text-sm font-medium border-2"
              style={{ 
                borderColor: formData.primary_color || '#7c3aed',
                color: formData.primary_color || '#7c3aed'
              }}
            >
              Outline Button
            </button>
          </div>
        </div>
      </div>

      {/* Social Links */}
      <div className="rounded-xl border border-border/50 bg-card p-6 space-y-5">
        <div>
          <h3 className="font-display text-lg font-semibold text-foreground">Social Links</h3>
          <p className="text-sm text-muted-foreground mt-1">Displayed in the footer. Leave empty to hide.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <FieldLabel label="Twitter/X" tooltip="Your Twitter/X profile URL. Displayed in footer." />
            <Input
              value={formData.social_twitter}
              onChange={(e) => setFormData(prev => ({ ...prev, social_twitter: e.target.value }))}
              placeholder="https://twitter.com/yourapp"
            />
          </div>
          <div>
            <FieldLabel label="LinkedIn" tooltip="Your LinkedIn company page URL." />
            <Input
              value={formData.social_linkedin}
              onChange={(e) => setFormData(prev => ({ ...prev, social_linkedin: e.target.value }))}
              placeholder="https://linkedin.com/company/yourapp"
            />
          </div>
          <div>
            <FieldLabel label="GitHub" tooltip="Your GitHub organization or repo URL." />
            <Input
              value={formData.social_github}
              onChange={(e) => setFormData(prev => ({ ...prev, social_github: e.target.value }))}
              placeholder="https://github.com/yourapp"
            />
          </div>
          <div>
            <FieldLabel label="YouTube" tooltip="Your YouTube channel URL." />
            <Input
              value={formData.social_youtube}
              onChange={(e) => setFormData(prev => ({ ...prev, social_youtube: e.target.value }))}
              placeholder="https://youtube.com/@yourapp"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button onClick={handleSave} disabled={saving} className="gap-2">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Branding
        </Button>
        <a href="/" target="_blank" rel="noopener noreferrer">
          <Button variant="outline" className="gap-2">
            <ExternalLink className="w-4 h-4" />
            Preview Site
          </Button>
        </a>
      </div>
    </div>
  );
};

// Helper to shift hue for gradient preview
function shiftHue(hex: string, shift: number): string {
  // Convert hex to RGB
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  const l = (max + min) / 2;
  const s = max === min ? 0 : l > 0.5 ? (max - min) / (2 - max - min) : (max - min) / (max + min);
  
  if (max !== min) {
    const d = max - min;
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  
  // Shift hue
  h = ((h * 360 + shift) % 360) / 360;
  
  // Convert back to RGB
  const hue2rgb = (p: number, q: number, t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1/6) return p + (q - p) * 6 * t;
    if (t < 1/2) return q;
    if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
    return p;
  };
  
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  
  const rNew = Math.round(hue2rgb(p, q, h + 1/3) * 255);
  const gNew = Math.round(hue2rgb(p, q, h) * 255);
  const bNew = Math.round(hue2rgb(p, q, h - 1/3) * 255);
  
  return `#${rNew.toString(16).padStart(2, '0')}${gNew.toString(16).padStart(2, '0')}${bNew.toString(16).padStart(2, '0')}`;
}

export default BrandingSettings;
