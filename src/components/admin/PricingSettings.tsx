import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Save, Loader2, Plus, X, HelpCircle, ExternalLink, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useSiteSettings, invalidateSettingsCache } from '@/hooks/useSiteSettings';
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

const PricingSettings = () => {
  const { settings, loading, updateMultipleSettings } = useSiteSettings();
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    free_credits: 3,
    free_features: ['3 presentations/month', 'Basic templates', 'PDF export'] as string[],
    pro_price_id: '',
    pro_display_price: 19,
    pro_credits: 100,
    pro_features: [] as string[],
    enterprise_price_id: '',
    enterprise_display_price: 49,
    enterprise_credits: -1,
    enterprise_features: [] as string[],
  });

  useEffect(() => {
    if (!loading && settings) {
      setFormData({
        free_credits: (settings as any).free_credits ?? 3,
        free_features: (settings as any).free_features ?? ['3 presentations/month', 'Basic templates', 'PDF export'],
        pro_price_id: settings.pro_price_id,
        pro_display_price: settings.pro_display_price,
        pro_credits: settings.pro_credits,
        pro_features: settings.pro_features || [],
        enterprise_price_id: settings.enterprise_price_id,
        enterprise_display_price: settings.enterprise_display_price,
        enterprise_credits: settings.enterprise_credits,
        enterprise_features: settings.enterprise_features || [],
      });
    }
  }, [loading, settings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const result = await updateMultipleSettings([
        { category: 'pricing', key: 'free_credits', value: formData.free_credits },
        { category: 'pricing', key: 'free_features', value: formData.free_features },
        { category: 'pricing', key: 'pro_price_id', value: formData.pro_price_id },
        { category: 'pricing', key: 'pro_display_price', value: formData.pro_display_price },
        { category: 'pricing', key: 'pro_credits', value: formData.pro_credits },
        { category: 'pricing', key: 'pro_features', value: formData.pro_features },
        { category: 'pricing', key: 'enterprise_price_id', value: formData.enterprise_price_id },
        { category: 'pricing', key: 'enterprise_display_price', value: formData.enterprise_display_price },
        { category: 'pricing', key: 'enterprise_credits', value: formData.enterprise_credits },
        { category: 'pricing', key: 'enterprise_features', value: formData.enterprise_features },
      ]);

      if (result.success) {
        invalidateSettingsCache();
        toast.success('Pricing settings saved successfully');
      } else {
        toast.error('Failed to save settings');
      }
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const addFeature = (plan: 'free' | 'pro' | 'enterprise') => {
    const key = `${plan}_features` as 'free_features' | 'pro_features' | 'enterprise_features';
    setFormData(prev => ({
      ...prev,
      [key]: [...prev[key], ''],
    }));
  };

  const removeFeature = (plan: 'free' | 'pro' | 'enterprise', index: number) => {
    const key = `${plan}_features` as 'free_features' | 'pro_features' | 'enterprise_features';
    setFormData(prev => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== index),
    }));
  };

  const updateFeature = (plan: 'free' | 'pro' | 'enterprise', index: number, value: string) => {
    const key = `${plan}_features` as 'free_features' | 'pro_features' | 'enterprise_features';
    setFormData(prev => ({
      ...prev,
      [key]: prev[key].map((f, i) => i === index ? value : f),
    }));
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
      {/* Info Box */}
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Make sure your Stripe Price IDs match the prices in your Stripe Dashboard. Display prices are what users see on the website.
        </AlertDescription>
      </Alert>

      {/* Free Plan */}
      <div className="rounded-xl border border-border/50 bg-card p-6 space-y-5">
        <div>
          <h3 className="font-display text-lg font-semibold text-foreground">Free Plan</h3>
          <p className="text-sm text-muted-foreground mt-1">Configure the free tier offering</p>
        </div>
        
        <div>
          <FieldLabel 
            label="Monthly Credits" 
            tooltip="Number of presentations/credits free users get each month. This resets monthly." 
          />
          <Input
            type="number"
            value={formData.free_credits}
            onChange={(e) => setFormData(prev => ({ ...prev, free_credits: parseInt(e.target.value) || 0 }))}
            placeholder="3"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <FieldLabel 
              label="Features" 
              tooltip="List of features included in the free plan. These appear on the pricing page." 
            />
            <Button variant="ghost" size="sm" onClick={() => addFeature('free')}>
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          <div className="space-y-2">
            {formData.free_features.map((feature, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  value={feature}
                  onChange={(e) => updateFeature('free', index, e.target.value)}
                  placeholder="Feature description"
                />
                <Button variant="ghost" size="sm" onClick={() => removeFeature('free', index)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pro Plan */}
      <div className="rounded-xl border-2 border-primary/30 bg-card p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-lg font-semibold text-foreground">Pro Plan</h3>
              <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">Most Popular</span>
            </div>
            <p className="text-sm text-muted-foreground mt-1">Your main paid offering</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <FieldLabel 
              label="Stripe Price ID" 
              tooltip="Get this from Stripe Dashboard → Products → Select product → Copy Price ID (starts with price_)" 
            />
            <Input
              value={formData.pro_price_id}
              onChange={(e) => setFormData(prev => ({ ...prev, pro_price_id: e.target.value }))}
              placeholder="price_xxxxx"
            />
          </div>
          <div>
            <FieldLabel 
              label="Display Price ($)" 
              tooltip="What users see on the pricing page. Make sure this matches your Stripe price!" 
            />
            <Input
              type="number"
              value={formData.pro_display_price}
              onChange={(e) => setFormData(prev => ({ ...prev, pro_display_price: parseInt(e.target.value) || 0 }))}
              placeholder="19"
            />
          </div>
        </div>

        <div>
          <FieldLabel 
            label="Monthly Credits" 
            tooltip="Number of presentations/credits Pro users get each month." 
          />
          <Input
            type="number"
            value={formData.pro_credits}
            onChange={(e) => setFormData(prev => ({ ...prev, pro_credits: parseInt(e.target.value) || 0 }))}
            placeholder="100"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <FieldLabel 
              label="Features" 
              tooltip="Features included in Pro plan. First feature should mention the credit limit." 
            />
            <Button variant="ghost" size="sm" onClick={() => addFeature('pro')}>
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          <div className="space-y-2">
            {formData.pro_features.map((feature, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  value={feature}
                  onChange={(e) => updateFeature('pro', index, e.target.value)}
                  placeholder="Feature description"
                />
                <Button variant="ghost" size="sm" onClick={() => removeFeature('pro', index)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Enterprise Plan */}
      <div className="rounded-xl border border-border/50 bg-card p-6 space-y-5">
        <div>
          <h3 className="font-display text-lg font-semibold text-foreground">Enterprise Plan</h3>
          <p className="text-sm text-muted-foreground mt-1">For larger teams and organizations</p>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <FieldLabel 
              label="Stripe Price ID" 
              tooltip="Enterprise plan Price ID from Stripe Dashboard." 
            />
            <Input
              value={formData.enterprise_price_id}
              onChange={(e) => setFormData(prev => ({ ...prev, enterprise_price_id: e.target.value }))}
              placeholder="price_xxxxx"
            />
          </div>
          <div>
            <FieldLabel 
              label="Display Price ($)" 
              tooltip="What users see. Enter 0 to show 'Custom' pricing." 
            />
            <Input
              type="number"
              value={formData.enterprise_display_price}
              onChange={(e) => setFormData(prev => ({ ...prev, enterprise_display_price: parseInt(e.target.value) || 0 }))}
              placeholder="49"
            />
          </div>
        </div>

        <div>
          <FieldLabel 
            label="Monthly Credits" 
            tooltip="Enter -1 for unlimited credits. Otherwise enter the number of monthly credits." 
          />
          <Input
            type="number"
            value={formData.enterprise_credits}
            onChange={(e) => setFormData(prev => ({ ...prev, enterprise_credits: parseInt(e.target.value) || 0 }))}
            placeholder="-1 (unlimited)"
          />
          <p className="text-xs text-muted-foreground mt-1">Use -1 for unlimited</p>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <FieldLabel 
              label="Features" 
              tooltip="Enterprise-specific features like SSO, dedicated support, etc." 
            />
            <Button variant="ghost" size="sm" onClick={() => addFeature('enterprise')}>
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          <div className="space-y-2">
            {formData.enterprise_features.map((feature, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  value={feature}
                  onChange={(e) => updateFeature('enterprise', index, e.target.value)}
                  placeholder="Feature description"
                />
                <Button variant="ghost" size="sm" onClick={() => removeFeature('enterprise', index)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button onClick={handleSave} disabled={saving} className="gap-2">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Pricing Settings
        </Button>
        <a href="/pricing" target="_blank" rel="noopener noreferrer">
          <Button variant="outline" className="gap-2">
            <ExternalLink className="w-4 h-4" />
            Preview Pricing
          </Button>
        </a>
      </div>
    </div>
  );
};

export default PricingSettings;
