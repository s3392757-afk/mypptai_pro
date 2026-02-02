import { useState, useEffect, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowLeft, Presentation, Save, FolderOpen, LogIn, Play } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useSlideGenerator } from "@/hooks/useSlideGenerator";
import { useAuth } from "@/hooks/useAuth";
import { usePresentations } from "@/hooks/usePresentations";
import { useQuota } from "@/hooks/useQuota";
import PromptInput from "@/components/generator/PromptInput";
import SlideSettings from "@/components/generator/SlideSettings";
import TemplateGallery from "@/components/generator/TemplateGallery";
import GenerationProgress from "@/components/generator/GenerationProgress";
import SlidePreview from "@/components/generator/SlidePreview";
import SlideThumbnails from "@/components/generator/SlideThumbnails";
import SlideEditor from "@/components/generator/SlideEditor";
import ExportPanel from "@/components/generator/ExportPanel";
import PresentationMode from "@/components/generator/PresentationMode";
import { QuotaWarning } from "@/components/generator/QuotaWarning";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const Generator = () => {
  const [searchParams] = useSearchParams();
  const presentationId = searchParams.get('id');
  
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [presentationTitle, setPresentationTitle] = useState('');
  const [currentPresentationId, setCurrentPresentationId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isPresentationMode, setIsPresentationMode] = useState(false);

  const { user } = useAuth();
  const { presentations, savePresentation } = usePresentations();
  const { quota, deductCredit, refreshQuota, isAtLimit } = useQuota();

  const {
    slides,
    currentSlideIndex,
    isGenerating,
    generationProgress,
    generationStep,
    settings,
    prompt,
    selectedTemplate,
    canUndo,
    canRedo,
    setPrompt,
    setSettings,
    setSelectedTemplate,
    setCurrentSlideIndex,
    generate,
    updateSlide,
    addSlide,
    deleteSlide,
    duplicateSlide,
    undo,
    redo,
    loadPresentation,
  } = useSlideGenerator();

  // Quota check function for the generator
  const checkQuota = useCallback(async () => {
    if (!user) {
      return { canGenerate: true }; // Allow non-authenticated users
    }
    
    if (quota.plan_type === 'enterprise') {
      return { canGenerate: true };
    }
    
    if (quota.credits_used >= quota.credits_limit) {
      return { 
        canGenerate: false, 
        message: `You've used all ${quota.credits_limit} presentations this month. Upgrade to Pro for more!` 
      };
    }
    
    return { canGenerate: true };
  }, [user, quota]);

  // Deduct credit function wrapper
  const handleDeductCredit = useCallback(async () => {
    if (!user) {
      return { success: true, message: 'Guest user' };
    }
    const result = await deductCredit();
    refreshQuota();
    return result;
  }, [user, deductCredit, refreshQuota]);

  // Handle generate with quota and auto-save
  const handleGenerate = useCallback(async () => {
    const generatedSlides = await generate(checkQuota, handleDeductCredit);
    
    // Auto-save after successful generation
    if (generatedSlides && generatedSlides.length > 0 && user) {
      const defaultTitle = prompt.slice(0, 50).trim() || 'Untitled Presentation';
      const result = await savePresentation(
        defaultTitle,
        generatedSlides,
        selectedTemplate,
        prompt,
        settings
      );
      if (result) {
        setCurrentPresentationId(result.id);
        setPresentationTitle(defaultTitle);
      }
    }
  }, [generate, checkQuota, handleDeductCredit, user, prompt, selectedTemplate, settings, savePresentation]);

  // Load presentation if ID is in URL
  useEffect(() => {
    if (presentationId && presentations.length > 0) {
      const presentation = presentations.find(p => p.id === presentationId);
      if (presentation && loadPresentation) {
        loadPresentation(
          presentation.slides_data,
          presentation.template_id,
          presentation.prompt || '',
          presentation.settings || undefined
        );
        setCurrentPresentationId(presentation.id);
        setPresentationTitle(presentation.title);
      }
    }
  }, [presentationId, presentations, loadPresentation]);

  const handleSave = async () => {
    if (!presentationTitle.trim()) return;
    
    setIsSaving(true);
    const result = await savePresentation(
      presentationTitle,
      slides,
      selectedTemplate,
      prompt,
      settings,
      currentPresentationId || undefined
    );
    
    if (result) {
      setCurrentPresentationId(result.id);
      setSaveDialogOpen(false);
    }
    setIsSaving(false);
  };

  const handleQuickSave = async () => {
    if (currentPresentationId && presentationTitle) {
      setIsSaving(true);
      await savePresentation(
        presentationTitle,
        slides,
        selectedTemplate,
        prompt,
        settings,
        currentPresentationId
      );
      setIsSaving(false);
    } else {
      setSaveDialogOpen(true);
    }
  };

  const currentSlide = slides[currentSlideIndex];

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-4 h-14 border-b border-border/30 bg-background/80 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <Link to={user ? "/dashboard" : "/"}>
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              {user ? "Dashboard" : "Back"}
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-r from-cyan-400 to-violet-400 p-1.5 rounded-lg">
              <Sparkles className="w-4 h-4 text-background" />
            </div>
            <span className="font-display font-bold gradient-text">SlideAI</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {slides.length > 0 && (
            <>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mr-2">
                <Presentation className="w-4 h-4" />
                <span>{slides.length} slides</span>
              </div>
              <Button
                variant="gradient"
                size="sm"
                onClick={() => setIsPresentationMode(true)}
              >
                <Play className="w-4 h-4 mr-2" />
                Present
              </Button>
            </>
          )}

          {user ? (
            <>
              {slides.length > 0 && (
                <>
                  {currentPresentationId ? (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={handleQuickSave}
                      disabled={isSaving}
                    >
                      <Save className="w-4 h-4 mr-2" />
                      {isSaving ? 'Saving...' : 'Save'}
                    </Button>
                  ) : (
                    <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <Save className="w-4 h-4 mr-2" />
                          Save
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Save Presentation</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 pt-4">
                          <Input
                            placeholder="Presentation title..."
                            value={presentationTitle}
                            onChange={(e) => setPresentationTitle(e.target.value)}
                          />
                          <Button 
                            onClick={handleSave} 
                            className="w-full"
                            disabled={!presentationTitle.trim() || isSaving}
                          >
                            {isSaving ? 'Saving...' : 'Save Presentation'}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  )}
                </>
              )}
              <Link to="/dashboard">
                <Button variant="ghost" size="sm">
                  <FolderOpen className="w-4 h-4 mr-2" />
                  My Presentations
                </Button>
              </Link>
            </>
          ) : (
            <Link to="/auth">
              <Button variant="ghost" size="sm">
                <LogIn className="w-4 h-4 mr-2" />
                Sign In to Save
              </Button>
            </Link>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Prompt & Settings */}
        <div className="w-80 border-r border-border/30 flex flex-col bg-muted/10">
          <ScrollArea className="flex-1">
            <div className="p-4 space-y-6">
              {user && <QuotaWarning />}
              <PromptInput
                prompt={prompt}
                setPrompt={setPrompt}
                onGenerate={handleGenerate}
                isGenerating={isGenerating}
                disabled={isAtLimit && !!user}
              />
              <div className="border-t border-border/30 pt-6">
                <SlideSettings
                  settings={settings}
                  setSettings={setSettings}
                  disabled={isGenerating}
                />
              </div>
              <div className="border-t border-border/30 pt-6">
                <TemplateGallery
                  selectedTemplate={selectedTemplate}
                  setSelectedTemplate={setSelectedTemplate}
                  disabled={isGenerating}
                />
              </div>
            </div>
          </ScrollArea>
        </div>

        {/* Center Panel - Preview */}
        <div className="flex-1 flex flex-col min-w-0">
          {isGenerating ? (
            <GenerationProgress progress={generationProgress} step={generationStep} />
          ) : slides.length > 0 ? (
            <>
              <ExportPanel
                slideCount={slides.length}
                canUndo={canUndo}
                canRedo={canRedo}
                onUndo={undo}
                onRedo={redo}
                slides={slides}
                templateId={selectedTemplate}
                aspectRatio={settings.aspectRatio}
              />
              <SlidePreview
                slides={slides}
                currentIndex={currentSlideIndex}
                setCurrentIndex={setCurrentSlideIndex}
                templateId={selectedTemplate}
                aspectRatio={settings.aspectRatio}
              />
              <SlideThumbnails
                slides={slides}
                currentIndex={currentSlideIndex}
                setCurrentIndex={setCurrentSlideIndex}
                templateId={selectedTemplate}
                onAddSlide={addSlide}
                onDeleteSlide={deleteSlide}
                onDuplicateSlide={duplicateSlide}
              />
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center mb-6">
                <Presentation className="w-10 h-10 text-primary" />
              </div>
              <h2 className="font-display text-2xl font-bold text-foreground mb-2">
                Ready to Create
              </h2>
              <p className="text-muted-foreground max-w-md">
                Enter a prompt describing your presentation, adjust settings, pick a template, and click Generate to create your slides.
              </p>
            </div>
          )}
        </div>

        {/* Right Panel - Editor */}
        {slides.length > 0 && currentSlide && !isGenerating && (
          <div className="w-80 border-l border-border/30 bg-muted/10">
            <SlideEditor
              slide={currentSlide}
              onUpdate={(updates) => updateSlide(currentSlideIndex, updates)}
            />
          </div>
        )}
      </div>

      {/* Presentation Mode */}
      {isPresentationMode && slides.length > 0 && (
        <PresentationMode
          slides={slides}
          templateId={selectedTemplate}
          aspectRatio={settings.aspectRatio}
          initialIndex={currentSlideIndex}
          onClose={() => setIsPresentationMode(false)}
        />
      )}
    </div>
  );
};

export default Generator;
