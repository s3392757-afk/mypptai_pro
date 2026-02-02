import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { Save, Loader2, Sparkles, ArrowRight, X, Eye, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { HelpCircle } from 'lucide-react';

const FieldLabel = ({ label, tooltip }: { label: string; tooltip: string }) => (
  <div className="flex items-center gap-1.5 mb-2">
    <Label className="text-sm font-medium text-foreground">{label}</Label>
    <Tooltip>
      <TooltipTrigger asChild>
        <HelpCircle className="w-3.5 h-3.5 text-muted-foreground cursor-help" />
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-xs">
        <p className="text-xs">{tooltip}</p>
      </TooltipContent>
    </Tooltip>
  </div>
);

const gradientPresets = [
  { 
    name: 'Primary Violet', 
    value: 'from-primary via-primary/90 to-violet-600',
    preview: 'bg-gradient-to-r from-violet-600 via-violet-500 to-violet-600'
  },
  { 
    name: 'Cyan Ocean', 
    value: 'from-cyan-500 via-cyan-600 to-blue-600',
    preview: 'bg-gradient-to-r from-cyan-500 via-cyan-600 to-blue-600'
  },
  { 
    name: 'Sunset', 
    value: 'from-orange-500 via-red-500 to-pink-500',
    preview: 'bg-gradient-to-r from-orange-500 via-red-500 to-pink-500'
  },
  { 
    name: 'Forest', 
    value: 'from-green-500 via-emerald-500 to-teal-500',
    preview: 'bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500'
  },
  { 
    name: 'Galaxy', 
    value: 'from-purple-600 via-pink-500 to-cyan-400',
    preview: 'bg-gradient-to-r from-purple-600 via-pink-500 to-cyan-400'
  },
  { 
    name: 'Dark Night', 
    value: 'from-gray-800 via-gray-700 to-gray-900',
    preview: 'bg-gradient-to-r from-gray-800 via-gray-700 to-gray-900'
  },
];

// Quick countdown presets
const countdownPresets = [
  { label: '1 Day', days: 1 },
  { label: '3 Days', days: 3 },
  { label: '7 Days', days: 7 },
  { label: '14 Days', days: 14 },
  { label: '30 Days', days: 30 },
];

const AnnouncementSettings = () => {
  const { settings, loading, updateMultipleSettings } = useSiteSettings();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(true);

  const [formData, setFormData] = useState({
    announcement_enabled: false,
    announcement_text: '🎉 50% OFF for Early Adopters! Use code LAUNCH50',
    announcement_link_text: 'Get Deal',
    announcement_link_url: '/pricing',
    announcement_bg_gradient: 'from-primary via-primary/90 to-violet-600',
    announcement_dismissible: true,
    announcement_countdown_end: '',
  });

  useEffect(() => {
    if (!loading) {
      setFormData({
        announcement_enabled: settings.announcement_enabled ?? false,
        announcement_text: settings.announcement_text || '🎉 50% OFF for Early Adopters! Use code LAUNCH50',
        announcement_link_text: settings.announcement_link_text || 'Get Deal',
        announcement_link_url: settings.announcement_link_url || '/pricing',
        announcement_bg_gradient: settings.announcement_bg_gradient || 'from-primary via-primary/90 to-violet-600',
        announcement_dismissible: settings.announcement_dismissible ?? true,
        announcement_countdown_end: settings.announcement_countdown_end || '',
      });
    }
  }, [loading, settings]);

  const setCountdownFromPreset = (days: number) => {
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + days);
    // Set to end of day
    endDate.setHours(23, 59, 59, 999);
    setFormData(prev => ({ 
      ...prev, 
      announcement_countdown_end: endDate.toISOString().slice(0, 16) 
    }));
  };

  const clearCountdown = () => {
    setFormData(prev => ({ ...prev, announcement_countdown_end: '' }));
  };

  const handleSave = async () => {
    setSaving(true);
    const updates = [
      { category: 'announcement', key: 'announcement_enabled', value: formData.announcement_enabled },
      { category: 'announcement', key: 'announcement_text', value: formData.announcement_text },
      { category: 'announcement', key: 'announcement_link_text', value: formData.announcement_link_text },
      { category: 'announcement', key: 'announcement_link_url', value: formData.announcement_link_url },
      { category: 'announcement', key: 'announcement_bg_gradient', value: formData.announcement_bg_gradient },
      { category: 'announcement', key: 'announcement_dismissible', value: formData.announcement_dismissible },
      { category: 'announcement', key: 'announcement_countdown_end', value: formData.announcement_countdown_end },
    ];

    const result = await updateMultipleSettings(updates);
    setSaving(false);

    if (result.success) {
      toast({
        title: 'Settings saved',
        description: 'Announcement bar settings have been updated.',
      });
    } else {
      toast({
        title: 'Error',
        description: result.error || 'Failed to save settings.',
        variant: 'destructive',
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Live Preview */}
      {showPreview && formData.announcement_enabled && (
        <div className="rounded-xl border border-border/50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 bg-muted/50">
            <span className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Eye className="w-4 h-4" />
              Live Preview
            </span>
          </div>
          <div 
            className={`relative overflow-hidden bg-gradient-to-r ${formData.announcement_bg_gradient} py-2.5 px-4`}
          >
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute -top-1/2 -left-1/4 w-1/2 h-full bg-white/10 rotate-12" />
              <div className="absolute -top-1/2 -right-1/4 w-1/2 h-full bg-white/5 -rotate-12" />
            </div>
            <div className="relative flex items-center justify-center gap-3">
              <Sparkles className="w-4 h-4 text-white shrink-0" />
              <p className="text-sm font-medium text-white text-center">
                {formData.announcement_text}
              </p>
              {formData.announcement_link_url && formData.announcement_link_text && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-white/20 rounded-full text-sm font-semibold text-white shrink-0">
                  {formData.announcement_link_text}
                  <ArrowRight className="w-3 h-3" />
                </span>
              )}
              {formData.announcement_dismissible && (
                <span className="absolute right-4 p-1 shrink-0">
                  <X className="w-4 h-4 text-white/70" />
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-border/50 bg-card p-6 space-y-6">
        {/* Enable Toggle */}
        <div className="flex items-center justify-between">
          <div>
            <Label className="text-base font-medium text-foreground">Enable Announcement Bar</Label>
            <p className="text-sm text-muted-foreground">Show a promotional banner at the top of your site</p>
          </div>
          <Switch
            checked={formData.announcement_enabled}
            onCheckedChange={(checked) => setFormData(prev => ({ ...prev, announcement_enabled: checked }))}
          />
        </div>

        {/* Message Text */}
        <div>
          <FieldLabel 
            label="Announcement Message" 
            tooltip="The text that appears in the announcement bar. Use emojis for extra attention!"
          />
          <Textarea
            value={formData.announcement_text}
            onChange={(e) => setFormData(prev => ({ ...prev, announcement_text: e.target.value }))}
            placeholder="🎉 50% OFF for Early Adopters!"
            className="resize-none"
            rows={2}
          />
        </div>

        {/* Link Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <FieldLabel 
              label="Button Text" 
              tooltip="Text for the call-to-action button (optional)"
            />
            <Input
              value={formData.announcement_link_text}
              onChange={(e) => setFormData(prev => ({ ...prev, announcement_link_text: e.target.value }))}
              placeholder="Get Deal"
            />
          </div>
          <div>
            <FieldLabel 
              label="Button Link" 
              tooltip="URL to redirect when button is clicked"
            />
            <Input
              value={formData.announcement_link_url}
              onChange={(e) => setFormData(prev => ({ ...prev, announcement_link_url: e.target.value }))}
              placeholder="/pricing"
            />
          </div>
        </div>

        {/* Background Gradient */}
        <div>
          <FieldLabel 
            label="Background Style" 
            tooltip="Choose a gradient style for the announcement bar"
          />
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {gradientPresets.map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, announcement_bg_gradient: preset.value }))}
                className={`relative h-12 rounded-lg ${preset.preview} transition-all duration-200 ${
                  formData.announcement_bg_gradient === preset.value 
                    ? 'ring-2 ring-primary ring-offset-2 ring-offset-background scale-105' 
                    : 'hover:scale-105 opacity-80 hover:opacity-100'
                }`}
              >
                <span className="absolute inset-0 flex items-center justify-center text-xs font-medium text-white drop-shadow-sm">
                  {preset.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Countdown Timer */}
        <div className="space-y-3">
          <FieldLabel 
            label="Deal Countdown Timer" 
            tooltip="Set an end date for the countdown timer. Leave empty to disable the countdown."
          />
          
          {/* Quick presets */}
          <div className="flex flex-wrap gap-2">
            {countdownPresets.map((preset) => (
              <Button
                key={preset.days}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCountdownFromPreset(preset.days)}
                className="text-xs"
              >
                <Clock className="w-3 h-3 mr-1" />
                {preset.label}
              </Button>
            ))}
            {formData.announcement_countdown_end && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearCountdown}
                className="text-xs text-destructive hover:text-destructive"
              >
                <X className="w-3 h-3 mr-1" />
                Clear
              </Button>
            )}
          </div>
          
          {/* Custom date picker */}
          <Input
            type="datetime-local"
            value={formData.announcement_countdown_end}
            onChange={(e) => setFormData(prev => ({ ...prev, announcement_countdown_end: e.target.value }))}
            className="max-w-xs"
          />
          
          {formData.announcement_countdown_end && (
            <p className="text-xs text-muted-foreground">
              Countdown ends: {new Date(formData.announcement_countdown_end).toLocaleString()}
            </p>
          )}
        </div>

        {/* Dismissible Toggle */}
        <div className="flex items-center justify-between">
          <div>
            <Label className="text-base font-medium text-foreground">Allow Dismiss</Label>
            <p className="text-sm text-muted-foreground">Let visitors close the announcement bar</p>
          </div>
          <Switch
            checked={formData.announcement_dismissible}
            onCheckedChange={(checked) => setFormData(prev => ({ ...prev, announcement_dismissible: checked }))}
          />
        </div>

        {/* Save Button */}
        <Button onClick={handleSave} disabled={saving} className="w-full gap-2">
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Save Announcement Settings
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

export default AnnouncementSettings;
