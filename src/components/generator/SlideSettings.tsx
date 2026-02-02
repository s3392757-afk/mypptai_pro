import { GeneratorSettings } from "@/types/slides";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Settings, Layers, Image, Monitor } from "lucide-react";

interface SlideSettingsProps {
  settings: GeneratorSettings;
  setSettings: (settings: Partial<GeneratorSettings>) => void;
  disabled?: boolean;
}

const SlideSettings = ({ settings, setSettings, disabled }: SlideSettingsProps) => {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 mb-2">
        <Settings className="w-5 h-5 text-primary" />
        <h2 className="font-display font-semibold text-foreground">Settings</h2>
      </div>

      {/* Slide Count */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="flex items-center gap-2 text-sm">
            <Layers className="w-4 h-4 text-muted-foreground" />
            Number of Slides
          </Label>
          <span className="text-sm font-medium text-primary">{settings.slideCount}</span>
        </div>
        <Slider
          value={[settings.slideCount]}
          onValueChange={([value]) => setSettings({ slideCount: value })}
          min={3}
          max={20}
          step={1}
          disabled={disabled}
          className="py-1"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>3</span>
          <span>20</span>
        </div>
      </div>

      {/* Style */}
      <div className="space-y-2">
        <Label className="text-sm">Presentation Style</Label>
        <Select
          value={settings.style}
          onValueChange={(value: GeneratorSettings['style']) => setSettings({ style: value })}
          disabled={disabled}
        >
          <SelectTrigger className="bg-muted/50 border-border/50">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="professional">Professional</SelectItem>
            <SelectItem value="creative">Creative</SelectItem>
            <SelectItem value="minimal">Minimal</SelectItem>
            <SelectItem value="bold">Bold</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Aspect Ratio */}
      <div className="space-y-2">
        <Label className="flex items-center gap-2 text-sm">
          <Monitor className="w-4 h-4 text-muted-foreground" />
          Aspect Ratio
        </Label>
        <Select
          value={settings.aspectRatio}
          onValueChange={(value: GeneratorSettings['aspectRatio']) => setSettings({ aspectRatio: value })}
          disabled={disabled}
        >
          <SelectTrigger className="bg-muted/50 border-border/50">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="16:9">16:9 (Widescreen)</SelectItem>
            <SelectItem value="4:3">4:3 (Standard)</SelectItem>
            <SelectItem value="1:1">1:1 (Square)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Include Images */}
      <div className="flex items-center justify-between py-2">
        <Label className="flex items-center gap-2 text-sm cursor-pointer">
          <Image className="w-4 h-4 text-muted-foreground" />
          Include Images
        </Label>
        <Switch
          checked={settings.includeImages}
          onCheckedChange={(checked) => setSettings({ includeImages: checked })}
          disabled={disabled}
        />
      </div>
    </div>
  );
};

export default SlideSettings;
