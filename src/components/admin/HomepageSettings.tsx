import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Save, Loader2, HelpCircle, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { useSiteSettings, invalidateSettingsCache } from '@/hooks/useSiteSettings';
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

const SectionToggle = ({ label, description, checked, onChange }: { 
  label: string; 
  description: string; 
  checked: boolean; 
  onChange: (checked: boolean) => void;
}) => (
  <div className="flex items-center justify-between py-3 border-b border-border/50 last:border-0">
    <div>
      <p className="text-sm font-medium text-foreground">{label}</p>
      <p className="text-xs text-muted-foreground">{description}</p>
    </div>
    <Switch checked={checked} onCheckedChange={onChange} />
  </div>
);

const HomepageSettings = () => {
  const { settings, loading, updateMultipleSettings } = useSiteSettings();
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    hero_headline: '',
    hero_subheadline: '',
    hero_badge: '',
    stats_users: '',
    stats_slides: '',
    stats_rating: '',
    cta_headline: '',
    cta_subheadline: '',
  });

  const [sectionVisibility, setSectionVisibility] = useState({
    show_features: true,
    show_testimonials: true,
    show_faq: true,
    show_cta: true,
    show_pricing: true,
  });

  useEffect(() => {
    if (!loading && settings) {
      setFormData({
        hero_headline: settings.hero_headline,
        hero_subheadline: settings.hero_subheadline,
        hero_badge: settings.hero_badge,
        stats_users: settings.stats?.users || '10K+',
        stats_slides: settings.stats?.slides || '500K+',
        stats_rating: settings.stats?.rating || '4.9',
        cta_headline: settings.cta_headline,
        cta_subheadline: settings.cta_subheadline,
      });
      
      // Load section visibility settings
      const visibility = (settings as any).section_visibility || {};
      setSectionVisibility({
        show_features: visibility.show_features ?? true,
        show_testimonials: visibility.show_testimonials ?? true,
        show_faq: visibility.show_faq ?? true,
        show_cta: visibility.show_cta ?? true,
        show_pricing: visibility.show_pricing ?? true,
      });
    }
  }, [loading, settings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const result = await updateMultipleSettings([
        { category: 'homepage', key: 'hero_headline', value: formData.hero_headline },
        { category: 'homepage', key: 'hero_subheadline', value: formData.hero_subheadline },
        { category: 'homepage', key: 'hero_badge', value: formData.hero_badge },
        { category: 'homepage', key: 'stats', value: {
          users: formData.stats_users,
          slides: formData.stats_slides,
          rating: formData.stats_rating,
        }},
        { category: 'homepage', key: 'cta_headline', value: formData.cta_headline },
        { category: 'homepage', key: 'cta_subheadline', value: formData.cta_subheadline },
        { category: 'homepage', key: 'section_visibility', value: sectionVisibility },
      ]);

      if (result.success) {
        invalidateSettingsCache();
        toast.success('Homepage settings saved successfully');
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
      {/* Section Visibility Toggles */}
      <div className="rounded-xl border border-border/50 bg-card p-6">
        <div className="mb-4">
          <h3 className="font-display text-lg font-semibold text-foreground">Section Visibility</h3>
          <p className="text-sm text-muted-foreground mt-1">Toggle sections on/off without deleting their content</p>
        </div>
        
        <SectionToggle 
          label="Features Section"
          description="Showcase your product features"
          checked={sectionVisibility.show_features}
          onChange={(checked) => setSectionVisibility(prev => ({ ...prev, show_features: checked }))}
        />
        <SectionToggle 
          label="Testimonials Section"
          description="Show customer reviews and quotes"
          checked={sectionVisibility.show_testimonials}
          onChange={(checked) => setSectionVisibility(prev => ({ ...prev, show_testimonials: checked }))}
        />
        <SectionToggle 
          label="FAQ Section"
          description="Frequently asked questions"
          checked={sectionVisibility.show_faq}
          onChange={(checked) => setSectionVisibility(prev => ({ ...prev, show_faq: checked }))}
        />
        <SectionToggle 
          label="Pricing Section"
          description="Display pricing plans"
          checked={sectionVisibility.show_pricing}
          onChange={(checked) => setSectionVisibility(prev => ({ ...prev, show_pricing: checked }))}
        />
        <SectionToggle 
          label="CTA Section"
          description="Final call-to-action before footer"
          checked={sectionVisibility.show_cta}
          onChange={(checked) => setSectionVisibility(prev => ({ ...prev, show_cta: checked }))}
        />
      </div>

      {/* Hero Section */}
      <div className="rounded-xl border border-border/50 bg-card p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg font-semibold text-foreground">Hero Section</h3>
            <p className="text-sm text-muted-foreground mt-1">The first thing visitors see</p>
          </div>
          <a href="/" target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline flex items-center gap-1">
            Preview <ExternalLink className="w-3 h-3" />
          </a>
        </div>
        
        <div>
          <FieldLabel 
            label="Badge Text" 
            tooltip="The small pill/badge above the headline. Use to highlight what makes you special (e.g., 'AI-Powered', 'New Feature')." 
          />
          <Input
            value={formData.hero_badge}
            onChange={(e) => setFormData(prev => ({ ...prev, hero_badge: e.target.value }))}
            placeholder="✨ AI-Powered Presentation Generator"
          />
        </div>

        <div>
          <FieldLabel 
            label="Headline" 
            tooltip="Your main value proposition. Keep it short, clear, and benefit-focused. This is the most important text on your site." 
          />
          <Textarea
            value={formData.hero_headline}
            onChange={(e) => setFormData(prev => ({ ...prev, hero_headline: e.target.value }))}
            placeholder="Create Stunning Presentations with AI"
            rows={2}
          />
        </div>

        <div>
          <FieldLabel 
            label="Subheadline" 
            tooltip="Expand on the headline with more details. Explain what you do and who it's for. Keep under 160 characters." 
          />
          <Textarea
            value={formData.hero_subheadline}
            onChange={(e) => setFormData(prev => ({ ...prev, hero_subheadline: e.target.value }))}
            placeholder="Transform your ideas into professional presentations in seconds..."
            rows={3}
          />
          <p className="text-xs text-muted-foreground mt-1">{formData.hero_subheadline.length}/160 characters</p>
        </div>
      </div>

      {/* Statistics */}
      <div className="rounded-xl border border-border/50 bg-card p-6 space-y-5">
        <div>
          <h3 className="font-display text-lg font-semibold text-foreground">Statistics</h3>
          <p className="text-sm text-muted-foreground mt-1">Social proof numbers shown below the hero</p>
        </div>
        
        <div className="grid grid-cols-3 gap-4">
          <div>
            <FieldLabel label="Active Users" tooltip="Total or active user count. Use K+ for thousands (e.g., '10K+')." />
            <Input
              value={formData.stats_users}
              onChange={(e) => setFormData(prev => ({ ...prev, stats_users: e.target.value }))}
              placeholder="10K+"
            />
          </div>
          <div>
            <FieldLabel label="Items Created" tooltip="Total items/slides/projects created. Use K+ for thousands." />
            <Input
              value={formData.stats_slides}
              onChange={(e) => setFormData(prev => ({ ...prev, stats_slides: e.target.value }))}
              placeholder="500K+"
            />
          </div>
          <div>
            <FieldLabel label="User Rating" tooltip="Your average user rating (e.g., '4.9'). Star is added automatically." />
            <Input
              value={formData.stats_rating}
              onChange={(e) => setFormData(prev => ({ ...prev, stats_rating: e.target.value }))}
              placeholder="4.9"
            />
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="rounded-xl border border-border/50 bg-card p-6 space-y-5">
        <div>
          <h3 className="font-display text-lg font-semibold text-foreground">CTA Section</h3>
          <p className="text-sm text-muted-foreground mt-1">Final call-to-action near the bottom of the page</p>
        </div>
        
        <div>
          <FieldLabel 
            label="CTA Headline" 
            tooltip="A compelling question or statement that encourages action." 
          />
          <Input
            value={formData.cta_headline}
            onChange={(e) => setFormData(prev => ({ ...prev, cta_headline: e.target.value }))}
            placeholder="Ready to Create Amazing Presentations?"
          />
        </div>

        <div>
          <FieldLabel 
            label="CTA Subheadline" 
            tooltip="Supporting text that reinforces the value proposition." 
          />
          <Textarea
            value={formData.cta_subheadline}
            onChange={(e) => setFormData(prev => ({ ...prev, cta_subheadline: e.target.value }))}
            placeholder="Join thousands of users who trust us for their presentations..."
            rows={2}
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button onClick={handleSave} disabled={saving} className="gap-2">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Homepage Settings
        </Button>
        <a href="/" target="_blank" rel="noopener noreferrer">
          <Button variant="outline" className="gap-2">
            <ExternalLink className="w-4 h-4" />
            Preview Homepage
          </Button>
        </a>
      </div>
    </div>
  );
};

export default HomepageSettings;
