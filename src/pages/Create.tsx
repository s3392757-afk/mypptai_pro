import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { usePresentationWizard } from "@/contexts/PresentationWizardContext";
import { useAuth } from "@/hooks/useAuth";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sparkles, ImageIcon, Wand2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import OutlineLoader from "@/components/generator/OutlineLoader";
import SEOHead from "@/components/SEOHead";
import { AppHeader } from "@/components/layout/AppHeader";
import StepIndicator from "@/components/wizard/StepIndicator";
import { cn } from "@/lib/utils";

const slideCountOptions = [5, 10, 15, 20];
const audienceToneOptions = [
  { value: "professional", label: "Professional" },
  { value: "academic", label: "Academic" },
  { value: "student", label: "Student" },
  { value: "creative", label: "Creative" },
  { value: "casual", label: "Casual" },
  { value: "minimal", label: "Minimal" },
];

const languageOptions = [
  { value: "english", label: "English" },
  { value: "spanish", label: "Spanish" },
  { value: "french", label: "French" },
  { value: "german", label: "German" },
  { value: "chinese", label: "Chinese" },
  { value: "japanese", label: "Japanese" },
  { value: "hindi", label: "Hindi" },
];

const wizardSteps = [
  { id: "create", label: "Create" },
  { id: "outline", label: "Outline" },
  { id: "template", label: "Template" },
  { id: "editor", label: "Editor" },
];

const Create = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { settings: siteSettings } = useSiteSettings();
  const { toast } = useToast();
  const {
    prompt,
    setPrompt,
    settings,
    setSettings,
    setOutline,
    setIsGeneratingOutline,
    setStep,
    reset,
  } = usePresentationWizard();

  // Reset wizard state when returning to create page for a new presentation
  useEffect(() => {
    reset();
  }, []);

  const [isLoading, setIsLoading] = useState(false);

  const handleGenerateOutline = async () => {
    if (!prompt.trim()) {
      toast({
        title: "Please enter a topic",
        description: "Describe what your presentation should be about.",
        variant: "destructive",
      });
      return;
    }

    if (!settings.slideCount || settings.slideCount === 0) {
      toast({
        title: "Please select number of slides",
        description: "Choose how many slides you want in your presentation.",
        variant: "destructive",
      });
      return;
    }

    if (!settings.style) {
      toast({
        title: "Please select audience tone",
        description: "Choose the tone/style for your presentation.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setIsGeneratingOutline(true);

    try {
      const { data, error } = await supabase.functions.invoke('generate-outline', {
        body: {
          prompt,
          slideCount: settings.slideCount,
          style: settings.style,
        },
      });

      if (error) throw error;

      if (data?.outline) {
        setOutline(data.outline);
        setStep('outline');
        navigate('/outline');
      } else {
        throw new Error('No outline generated');
      }
    } catch (error) {
      console.error('Error generating outline:', error);
      toast({
        title: "Failed to generate outline",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
      setIsGeneratingOutline(false);
    }
  };

  if (!user) {
    navigate('/auth');
    return null;
  }

  if (isLoading) {
    return <OutlineLoader />;
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <SEOHead 
        title={`Create Presentation - ${siteSettings.app_name}`}
        description="Create your AI-powered presentation. Enter your topic and let AI generate stunning slides."
        noIndex={true}
      />
      
      {/* Background Decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-full blur-3xl opacity-50" />
        <div className="absolute top-1/2 -left-40 w-80 h-80 bg-gradient-to-tr from-secondary/15 to-primary/15 rounded-full blur-3xl opacity-40" />
        <div className="absolute -bottom-20 right-1/4 w-64 h-64 bg-gradient-to-t from-primary/10 to-secondary/10 rounded-full blur-2xl opacity-30" />
      </div>

      {/* Header */}
      <AppHeader />

      {/* Main Content */}
      <main className="relative container mx-auto px-4 py-8 md:py-12">
        <div className="max-w-2xl mx-auto">
          {/* Step Indicator */}
          <StepIndicator steps={wizardSteps} currentStep={0} />

          {/* Main Card */}
          <div className="relative bg-card/80 backdrop-blur-sm border border-border/50 rounded-3xl p-6 md:p-10 shadow-2xl shadow-primary/5">
            {/* Subtle gradient border effect */}
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-primary/10 via-transparent to-secondary/10 opacity-50 pointer-events-none" />
            
            <div className="relative">
              {/* Topic Section */}
              <div className="text-center mb-8">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20 text-sm font-medium mb-4">
                  <Wand2 className="w-4 h-4 text-primary" />
                  <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent font-semibold">AI-Powered</span>
                </div>
                <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-2">
                  WHAT'S YOUR TOPIC?
                </h1>
                <p className="text-muted-foreground text-sm">
                  Tell us what your presentation is about
                </p>
              </div>

              {/* Topic Input */}
              <div className="mb-8">
                <Textarea
                  placeholder="e.g., The future of artificial intelligence in healthcare, Quarterly business review, Introduction to sustainable energy..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="min-h-[120px] resize-none text-base border-2 border-border/50 focus:border-primary rounded-xl bg-background/50 backdrop-blur-sm"
                  disabled={isLoading}
                />
              </div>

              {/* Settings Grid */}
              <div className="space-y-6 mb-8">
                {/* Audience Tone */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-foreground">Audience Tone</Label>
                  <div className="flex flex-wrap gap-2">
                    {audienceToneOptions.map((option) => (
                      <button
                        key={option.value}
                        onClick={() => setSettings({ style: option.value as any })}
                        className={cn(
                          "px-3 py-2 rounded-full text-sm font-medium transition-all duration-300",
                          settings.style === option.value
                            ? "bg-gradient-to-r from-primary to-secondary text-primary-foreground shadow-lg shadow-primary/30"
                            : "bg-muted/50 text-muted-foreground hover:bg-muted border border-border/50"
                        )}
                        disabled={isLoading}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Slide Count */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-foreground">Number of Slides</Label>
                  <div className="flex flex-wrap gap-2">
                    {slideCountOptions.map((count) => (
                      <button
                        key={count}
                        onClick={() => setSettings({ slideCount: count })}
                        className={cn(
                          "w-14 h-10 rounded-xl text-sm font-medium transition-all duration-300",
                          settings.slideCount === count
                            ? "bg-gradient-to-r from-primary to-secondary text-primary-foreground shadow-lg shadow-primary/30"
                            : "bg-muted/50 text-muted-foreground hover:bg-muted border border-border/50"
                        )}
                        disabled={isLoading}
                      >
                        {count}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Language & Aspect Ratio Row */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-foreground">Language</Label>
                    <Select defaultValue="english" disabled={isLoading}>
                      <SelectTrigger className="rounded-xl border-border/50 bg-background/50">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {languageOptions.map((lang) => (
                          <SelectItem key={lang.value} value={lang.value}>
                            {lang.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-foreground">Aspect Ratio</Label>
                    <Select
                      value={settings.aspectRatio}
                      onValueChange={(value: any) => setSettings({ aspectRatio: value })}
                      disabled={isLoading}
                    >
                      <SelectTrigger className="rounded-xl border-border/50 bg-background/50">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="16:9">16:9 Widescreen</SelectItem>
                        <SelectItem value="4:3">4:3 Standard</SelectItem>
                        <SelectItem value="1:1">1:1 Square</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Include Images Toggle */}
                <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30 border border-border/50 backdrop-blur-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                      <ImageIcon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-foreground">Include Smart Imagery</Label>
                      <p className="text-xs text-muted-foreground">
                        Auto-add relevant images to slides
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={settings.includeImages}
                    onCheckedChange={(checked) => setSettings({ includeImages: checked })}
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* Generate Button */}
              <Button
                size="lg"
                className="w-full h-14 text-lg gap-3 rounded-xl bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-all duration-300 shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 text-white"
                onClick={handleGenerateOutline}
                disabled={isLoading || !prompt.trim()}
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    GENERATE PRESENTATION
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Create;