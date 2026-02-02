import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { Plus, Trash2, Save, Loader2, GripVertical, Edit3, Layers, Download } from 'lucide-react';
import { toast } from 'sonner';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Step {
  step: number;
  icon: string;
  title: string;
  description: string;
}

const iconOptions = [
  { value: 'Edit3', label: 'Edit / Write', icon: Edit3 },
  { value: 'Layers', label: 'Layers / Generate', icon: Layers },
  { value: 'Download', label: 'Download / Export', icon: Download },
];

const HowItWorksSettings = () => {
  const { settings, updateSetting } = useSiteSettings();
  const [steps, setSteps] = useState<Step[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings.how_it_works && settings.how_it_works.length > 0) {
      setSteps(settings.how_it_works);
    } else {
      // Default steps
      setSteps([
        {
          step: 1,
          icon: 'Edit3',
          title: 'Enter Your Topic',
          description: 'Simply type in your presentation topic or paste your content. Our AI will understand and structure it perfectly.',
        },
        {
          step: 2,
          icon: 'Layers',
          title: 'AI Generates Slides',
          description: 'Watch as our AI creates beautiful, professional slides with compelling content, images, and perfect layouts.',
        },
        {
          step: 3,
          icon: 'Download',
          title: 'Export & Present',
          description: 'Download your presentation as PDF or PowerPoint, or present directly from the browser. It\'s that simple!',
        },
      ]);
    }
  }, [settings.how_it_works]);

  const handleStepChange = (index: number, field: keyof Step, value: string | number) => {
    const updated = [...steps];
    updated[index] = { ...updated[index], [field]: value };
    setSteps(updated);
  };

  const handleAddStep = () => {
    if (steps.length >= 5) {
      toast.error('Maximum 5 steps allowed');
      return;
    }
    setSteps([
      ...steps,
      {
        step: steps.length + 1,
        icon: 'Edit3',
        title: 'New Step',
        description: 'Describe this step...',
      },
    ]);
  };

  const handleRemoveStep = (index: number) => {
    if (steps.length <= 2) {
      toast.error('Minimum 2 steps required');
      return;
    }
    const updated = steps.filter((_, i) => i !== index).map((s, i) => ({ ...s, step: i + 1 }));
    setSteps(updated);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const result = await updateSetting('content', 'how_it_works', steps);
      if (result.success) {
        toast.success('How It Works section updated!');
      } else {
        toast.error(result.error || 'Failed to save');
      }
    } catch (error) {
      toast.error('Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Process Steps</span>
            <Button onClick={handleAddStep} variant="outline" size="sm" disabled={steps.length >= 5}>
              <Plus className="w-4 h-4 mr-2" />
              Add Step
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {steps.map((step, index) => (
            <div
              key={index}
              className="rounded-lg border border-border/50 bg-muted/20 p-4 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <GripVertical className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium text-foreground">Step {step.step}</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveStep(index)}
                  className="text-destructive hover:text-destructive"
                  disabled={steps.length <= 2}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">Icon</label>
                  <Select
                    value={step.icon}
                    onValueChange={(value) => handleStepChange(index, 'icon', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {iconOptions.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          <div className="flex items-center gap-2">
                            <opt.icon className="w-4 h-4" />
                            <span>{opt.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">Title</label>
                  <Input
                    value={step.title}
                    onChange={(e) => handleStepChange(index, 'title', e.target.value)}
                    placeholder="Step title"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm text-muted-foreground mb-2 block">Description</label>
                <Textarea
                  value={step.description}
                  onChange={(e) => handleStepChange(index, 'description', e.target.value)}
                  placeholder="Step description..."
                  rows={2}
                />
              </div>
            </div>
          ))}

          <Button onClick={handleSave} disabled={saving} className="w-full mt-4">
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default HowItWorksSettings;
