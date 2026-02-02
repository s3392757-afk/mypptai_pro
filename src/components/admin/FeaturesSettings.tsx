import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Save, Loader2, Plus, X, GripVertical } from 'lucide-react';
import { toast } from 'sonner';
import { useSiteSettings, invalidateSettingsCache } from '@/hooks/useSiteSettings';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const iconOptions = [
  { value: 'Brain', label: 'Brain' },
  { value: 'Sparkles', label: 'Sparkles' },
  { value: 'FileImage', label: 'Image' },
  { value: 'Layout', label: 'Layout' },
  { value: 'Zap', label: 'Lightning' },
  { value: 'Layers', label: 'Layers' },
  { value: 'Palette', label: 'Palette' },
  { value: 'Download', label: 'Download' },
];

interface Feature {
  icon: string;
  title: string;
  description: string;
}

const defaultFeatures: Feature[] = [
  { icon: 'Brain', title: 'AI-Powered Content', description: 'Our advanced AI understands your topic and generates compelling content.' },
  { icon: 'Sparkles', title: 'Smart Design', description: 'Beautiful templates that adapt to your content.' },
  { icon: 'FileImage', title: 'Automatic Images', description: 'Relevant, high-quality images automatically selected.' },
  { icon: 'Layout', title: 'Multiple Templates', description: 'Choose from stunning templates for any purpose.' },
  { icon: 'Zap', title: 'Lightning Fast', description: 'Generate presentations in seconds, not hours.' },
  { icon: 'Layers', title: 'Edit & Customize', description: 'Full control over every aspect of your slides.' },
  { icon: 'Palette', title: 'Brand Colors', description: 'Match your brand with customizable color schemes.' },
  { icon: 'Download', title: 'Export Anywhere', description: 'Download as PDF, PowerPoint, or present in browser.' },
];

const FeaturesSettings = () => {
  const { settings, loading, updateSetting } = useSiteSettings();
  const [saving, setSaving] = useState(false);
  const [features, setFeatures] = useState<Feature[]>(defaultFeatures);

  useEffect(() => {
    if (!loading && settings.features && settings.features.length > 0) {
      setFeatures(settings.features);
    }
  }, [loading, settings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const result = await updateSetting('content', 'features', features);
      if (result.success) {
        invalidateSettingsCache();
        toast.success('Features saved successfully');
      } else {
        toast.error('Failed to save features');
      }
    } catch (error) {
      toast.error('Failed to save features');
    } finally {
      setSaving(false);
    }
  };

  const addFeature = () => {
    setFeatures([...features, { icon: 'Zap', title: '', description: '' }]);
  };

  const removeFeature = (index: number) => {
    setFeatures(features.filter((_, i) => i !== index));
  };

  const updateFeature = (index: number, field: keyof Feature, value: string) => {
    setFeatures(features.map((f, i) => 
      i === index ? { ...f, [field]: value } : f
    ));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Manage the features displayed on the homepage. Recommended: 4-8 features.
        </p>
        <Button variant="outline" size="sm" onClick={addFeature}>
          <Plus className="w-4 h-4 mr-2" />
          Add Feature
        </Button>
      </div>

      <div className="space-y-4">
        {features.map((feature, index) => (
          <div key={index} className="rounded-xl border border-border/50 bg-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GripVertical className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground">Feature {index + 1}</span>
              </div>
              <Button variant="ghost" size="sm" onClick={() => removeFeature(index)}>
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Icon</label>
                <Select
                  value={feature.icon}
                  onValueChange={(value) => updateFeature(index, 'icon', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {iconOptions.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="md:col-span-2">
                <label className="text-xs text-muted-foreground mb-1 block">Title</label>
                <Input
                  value={feature.title}
                  onChange={(e) => updateFeature(index, 'title', e.target.value)}
                  placeholder="Feature title"
                />
              </div>
            </div>
            
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Description</label>
              <Textarea
                value={feature.description}
                onChange={(e) => updateFeature(index, 'description', e.target.value)}
                placeholder="Feature description"
                rows={2}
              />
            </div>
          </div>
        ))}
      </div>

      <Button onClick={handleSave} disabled={saving} className="gap-2">
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        Save Features
      </Button>
    </div>
  );
};

export default FeaturesSettings;
