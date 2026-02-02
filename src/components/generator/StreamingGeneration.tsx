import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { usePresentationWizard } from "@/contexts/PresentationWizardContext";
import { useAuth } from "@/hooks/useAuth";
import { usePresentations } from "@/hooks/usePresentations";
import { useQuota } from "@/hooks/useQuota";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import StreamingSlideView from "./StreamingSlideView";
import { Slide } from "@/types/slides";
import { Sparkles, Check, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { AppHeader } from "@/components/layout/AppHeader";

const StreamingGeneration = () => {
  const navigate = useNavigate();
  const { user, session } = useAuth();
  const { toast } = useToast();
  const { savePresentation } = usePresentations();
  const { refreshQuota } = useQuota();
  const { settings: siteSettings } = useSiteSettings();

  const {
    prompt,
    outline,
    settings,
    selectedTemplate,
    slides,
    setSlides,
    addSlide,
    isGenerating,
    setIsGenerating,
    currentGeneratingIndex,
    setCurrentGeneratingIndex,
    setPresentationId,
    setPresentationTitle,
    setStep,
  } = usePresentationWizard();

  const [isComplete, setIsComplete] = useState(false);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [showCompletionPopup, setShowCompletionPopup] = useState(false);
  const generatedSlidesRef = useRef<Slide[]>([]);
  const hasStartedRef = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Reset state when outline changes (new presentation)
  useEffect(() => {
    hasStartedRef.current = false;
    setSlides([]);
    generatedSlidesRef.current = [];
    setIsComplete(false);
    setShowCompletionPopup(false);
    setActiveSlideIndex(0);
  }, [outline]);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    if (outline.length === 0) {
      navigate('/create');
      return;
    }

    if (!hasStartedRef.current && slides.length === 0 && !isGenerating) {
      hasStartedRef.current = true;
      startStreamingGeneration();
    }
  }, [outline, user]);

  // Auto-scroll to active slide
  useEffect(() => {
    if (containerRef.current && slides.length > 0) {
      const slideElements = containerRef.current.querySelectorAll('[data-slide-index]');
      const activeElement = slideElements[activeSlideIndex];
      if (activeElement) {
        activeElement.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'center' 
        });
      }
    }
  }, [activeSlideIndex]);

  const handleSlideComplete = () => {
    if (activeSlideIndex < slides.length - 1) {
      setActiveSlideIndex(prev => prev + 1);
    }
  };

  // Update active slide when new slide is generated
  useEffect(() => {
    if (slides.length > 0 && isGenerating) {
      setActiveSlideIndex(slides.length - 1);
    }
  }, [slides.length, isGenerating]);

  const startStreamingGeneration = async () => {
    // Refresh quota and get fresh data directly
    const freshQuota = await refreshQuota();

    if (!freshQuota || !freshQuota.can_generate) {
      toast({
        title: "Generation limit reached",
        description: "Please upgrade your plan.",
        variant: "destructive",
      });
      navigate('/pricing');
      return;
    }

    const accessToken = session?.access_token;
    if (!accessToken) {
      toast({
        title: "Session expired",
        description: "Please sign in again to generate presentations.",
        variant: "destructive",
      });
      navigate('/auth');
      return;
    }

    setIsGenerating(true);
    setSlides([]);
    setCurrentGeneratingIndex(0);
    generatedSlidesRef.current = [];

    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;

      const response = await fetch(`${supabaseUrl}/functions/v1/generate-slides-stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          outline,
          template: selectedTemplate,
          style: settings.style,
          includeImages: settings.includeImages,
          prompt,
        }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => null as any);
        throw new Error(err?.error || err?.message || 'Failed to start generation');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const jsonStr = line.slice(6).trim();
            if (jsonStr === '[DONE]') {
              setIsGenerating(false);
              setCurrentGeneratingIndex(-1);
              setIsComplete(true);

              // Auto-save the presentation
              const title = prompt.slice(0, 50).trim() || 'Untitled Presentation';
              setPresentationTitle(title);

              const allSlides = generatedSlidesRef.current;
              if (allSlides.length > 0) {
                try {
                  const result = await savePresentation(title, allSlides, selectedTemplate, prompt, settings);
                  if (result) {
                    setPresentationId(result.id);
                  }
                } catch (err) {
                  console.error('Auto-save failed:', err);
                }
              }

              // Show completion popup after a short delay
              setTimeout(() => {
                setShowCompletionPopup(true);
              }, 1500);
              
              continue;
            }

            try {
              const data = JSON.parse(jsonStr);
              if (data.type === 'slide') {
                addSlide(data.slide);
                generatedSlidesRef.current = [...generatedSlidesRef.current, data.slide];
                setCurrentGeneratingIndex(data.index);
              }
            } catch {}
          }
        }
      }
    } catch (error) {
      setIsGenerating(false);
      toast({ title: "Generation failed", description: "Please try again.", variant: "destructive" });
      navigate('/templates');
    }
  };

  const handleContinueToEditor = () => {
    setStep('editor');
    navigate('/editor');
  };

  if (outline.length === 0) return null;

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-primary/15 to-secondary/15 rounded-full blur-3xl opacity-50 animate-pulse" />
        <div className="absolute top-1/2 -left-40 w-80 h-80 bg-gradient-to-tr from-secondary/10 to-primary/10 rounded-full blur-3xl opacity-40" />
        <div className="absolute -bottom-20 right-1/4 w-64 h-64 bg-gradient-to-t from-primary/10 to-secondary/10 rounded-full blur-2xl opacity-30" />
      </div>

      {/* Header with Progress */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto px-4 h-14 sm:h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg shadow-lg shadow-primary/20" style={{ background: 'var(--gradient-primary)' }}>
              <Sparkles className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-lg gradient-text hidden sm:inline">
              {siteSettings.app_name}
            </span>
          </div>

          {/* Progress indicator */}
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="flex items-center gap-1 sm:gap-2">
              <div className="flex gap-0.5 sm:gap-1">
                {outline.map((_, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full transition-all duration-300",
                      idx < slides.length 
                        ? "bg-gradient-to-r from-primary to-secondary" 
                        : idx === slides.length && isGenerating 
                          ? "bg-primary/50 animate-pulse" 
                          : "bg-muted"
                    )}
                  />
                ))}
              </div>
              <span className="text-xs sm:text-sm text-muted-foreground ml-1 sm:ml-2 font-medium">
                {slides.length}/{outline.length}
              </span>
            </div>

            {isComplete && (
              <Button onClick={handleContinueToEditor} size="sm" className="gap-1 sm:gap-2 h-8 sm:h-9 text-xs sm:text-sm bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-white">
                <span className="hidden sm:inline">Continue</span>
                <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" />
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Vertical Slides Container */}
      <main 
        ref={containerRef}
        className="relative pt-20 sm:pt-24 pb-8 sm:pb-16 px-3 sm:px-4 md:px-8 max-w-5xl mx-auto"
      >
        {/* Initial loading state */}
        {slides.length === 0 && isGenerating && (
          <div className="h-[50vh] sm:h-[60vh] flex flex-col items-center justify-center animate-fade-in">
            <div className="relative w-16 h-16 sm:w-24 sm:h-24 mb-6 sm:mb-8">
              <div className="absolute inset-0 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-primary/20 to-secondary/20 animate-pulse" />
              <div className="absolute inset-0 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-primary to-secondary opacity-20 animate-ping" />
              <div className="relative w-full h-full rounded-2xl sm:rounded-3xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                <Sparkles className="w-8 h-8 sm:w-12 sm:h-12 text-primary" />
              </div>
            </div>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-foreground mb-2 sm:mb-3 text-center">
              Creating your presentation...
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground text-center max-w-md px-4">
              Our AI is generating beautiful slides based on your topic
            </p>
          </div>
        )}

        {/* Slides List */}
        <div className="space-y-6 sm:space-y-12">
          {slides.map((slide, index) => (
            <div
              key={slide.id}
              data-slide-index={index}
              className={cn(
                "transition-all duration-700",
                index === activeSlideIndex 
                  ? "opacity-100 scale-100" 
                  : "opacity-60 scale-[0.98] sm:scale-95"
              )}
            >
              {/* Slide number badge */}
              <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-4">
                <div className={cn(
                  "w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-medium transition-all duration-300",
                  index <= activeSlideIndex 
                    ? "bg-gradient-to-br from-primary to-secondary text-primary-foreground shadow-lg shadow-primary/30" 
                    : "bg-muted text-muted-foreground"
                )}>
                  {index + 1}
                </div>
                <span className="text-xs sm:text-sm font-medium text-muted-foreground truncate max-w-[200px] sm:max-w-none">
                  {outline[index]?.title || `Slide ${index + 1}`}
                </span>
                {index === activeSlideIndex && isGenerating && (
                  <div className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20 text-primary text-[10px] sm:text-xs font-medium">
                    <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-primary animate-pulse" />
                    Live
                  </div>
                )}
              </div>

              {/* Slide Preview */}
              <StreamingSlideView
                slide={slide}
                templateId={selectedTemplate}
                aspectRatio={settings.aspectRatio}
                isActive={index === activeSlideIndex}
                onComplete={handleSlideComplete}
              />
            </div>
          ))}
        </div>

        {/* Generating next slide indicator */}
        {isGenerating && slides.length > 0 && slides.length < outline.length && (
          <div className="mt-6 sm:mt-12 flex items-center justify-center gap-2 sm:gap-3 text-muted-foreground animate-fade-in">
            <div className="w-5 h-5 sm:w-6 sm:h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
            <span className="text-xs sm:text-sm font-medium">
              Slide {slides.length + 1} of {outline.length}...
            </span>
          </div>
        )}
      </main>

      {/* Completion Popup */}
      {showCompletionPopup && (
        <div className="fixed inset-0 bg-background/90 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="relative bg-card border border-border/50 rounded-2xl sm:rounded-3xl p-6 sm:p-10 text-center max-w-sm sm:max-w-md shadow-2xl animate-scale-in overflow-hidden">
            {/* Background gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 pointer-events-none" />
            
            {/* Success Animation */}
            <div className="relative w-16 h-16 sm:w-24 sm:h-24 mx-auto mb-6 sm:mb-8">
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary to-secondary animate-pulse" />
              <div className="absolute inset-1.5 sm:inset-2 rounded-full bg-card flex items-center justify-center">
                <Check className="w-6 h-6 sm:w-10 sm:h-10 text-primary" />
              </div>
              {/* Confetti-like particles */}
              <div className="absolute -top-1 -left-1 sm:-top-2 sm:-left-2 w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-primary/60 animate-float" />
              <div className="absolute -top-0.5 -right-2 sm:-top-1 sm:-right-3 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-secondary/60 animate-float" style={{ animationDelay: '0.2s' }} />
              <div className="absolute -bottom-1 -right-1 sm:-bottom-2 sm:-right-2 w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-primary/40 animate-float" style={{ animationDelay: '0.4s' }} />
              <div className="absolute -bottom-0.5 -left-2 sm:-bottom-1 sm:-left-3 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-secondary/50 animate-float" style={{ animationDelay: '0.6s' }} />
            </div>

            <h2 className="relative text-2xl sm:text-3xl font-display font-bold text-foreground mb-2 sm:mb-3">
              Your presentation is ready!
            </h2>
            <p className="relative text-sm sm:text-base text-muted-foreground mb-6 sm:mb-8">
              {slides.length} beautiful slides have been generated and saved.
            </p>

            <Button 
              onClick={handleContinueToEditor} 
              size="lg" 
              className="relative w-full h-12 sm:h-14 text-base sm:text-lg gap-2 sm:gap-3 rounded-xl bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-all duration-300 shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 text-white"
            >
              Open Editor
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StreamingGeneration;