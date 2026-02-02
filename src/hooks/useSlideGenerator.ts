import { useState, useCallback } from "react";
import { Slide, GeneratorSettings, GeneratorState } from "@/types/slides";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface QuotaCheckResult {
  canGenerate: boolean;
  message?: string;
}

interface DeductCreditResult {
  success: boolean;
  message: string;
}

const defaultSettings: GeneratorSettings = {
  slideCount: 8,
  style: 'professional',
  aspectRatio: '16:9',
  includeImages: true,
};

const initialState: GeneratorState = {
  slides: [],
  currentSlideIndex: 0,
  isGenerating: false,
  generationProgress: 0,
  generationStep: '',
  settings: defaultSettings,
  prompt: '',
  selectedTemplate: 'corporate',
  history: [],
  historyIndex: -1,
};

export const useSlideGenerator = () => {
  const [state, setState] = useState<GeneratorState>(initialState);
  const { toast } = useToast();

  const loadPresentation = useCallback((
    slides: Slide[],
    templateId: string,
    prompt: string,
    settings?: GeneratorSettings
  ) => {
    setState(prev => ({
      ...prev,
      slides,
      selectedTemplate: templateId,
      prompt,
      settings: settings || prev.settings,
      currentSlideIndex: 0,
      history: [slides],
      historyIndex: 0,
    }));
  }, []);

  const setPrompt = useCallback((prompt: string) => {
    setState(prev => ({ ...prev, prompt }));
  }, []);

  const setSettings = useCallback((settings: Partial<GeneratorSettings>) => {
    setState(prev => ({ 
      ...prev, 
      settings: { ...prev.settings, ...settings } 
    }));
  }, []);

  const setSelectedTemplate = useCallback((templateId: string) => {
    setState(prev => ({ ...prev, selectedTemplate: templateId }));
  }, []);

  const setCurrentSlideIndex = useCallback((index: number) => {
    setState(prev => ({ 
      ...prev, 
      currentSlideIndex: Math.max(0, Math.min(index, prev.slides.length - 1))
    }));
  }, []);

  const saveToHistory = useCallback((slides: Slide[]) => {
    setState(prev => ({
      ...prev,
      history: [...prev.history.slice(0, prev.historyIndex + 1), slides],
      historyIndex: prev.historyIndex + 1,
    }));
  }, []);

  const generate = useCallback(async (
    checkQuota?: () => Promise<QuotaCheckResult>,
    deductCredit?: () => Promise<DeductCreditResult>
  ): Promise<Slide[] | null> => {
    if (!state.prompt.trim()) {
      toast({
        title: "Please enter a prompt",
        description: "Describe what your presentation should be about.",
        variant: "destructive",
      });
      return null;
    }

    // Check quota before generating if function provided
    if (checkQuota) {
      const quotaResult = await checkQuota();
      if (!quotaResult.canGenerate) {
        toast({
          title: "Credit limit reached",
          description: quotaResult.message || "Please upgrade your plan to continue generating presentations.",
          variant: "destructive",
        });
        return null;
      }
    }

    setState(prev => ({ 
      ...prev, 
      isGenerating: true, 
      generationProgress: 0,
      generationStep: 'Connecting to AI...',
    }));

    // Simulate progress updates
    const progressInterval = setInterval(() => {
      setState(prev => {
        if (prev.generationProgress < 90) {
          const newProgress = prev.generationProgress + Math.random() * 15;
          const steps = [
            'Analyzing your prompt...',
            'Creating presentation outline...',
            'Generating slide content...',
            'Crafting engaging headlines...',
            'Adding finishing touches...',
          ];
          const stepIndex = Math.min(Math.floor(newProgress / 20), steps.length - 1);
          return {
            ...prev,
            generationProgress: Math.min(newProgress, 90),
            generationStep: steps[stepIndex],
          };
        }
        return prev;
      });
    }, 500);

    try {
      const { data, error } = await supabase.functions.invoke('generate-slides', {
        body: {
          prompt: state.prompt,
          slideCount: state.settings.slideCount,
          style: state.settings.style,
        },
      });

      clearInterval(progressInterval);

      if (error) {
        throw new Error(error.message || 'Failed to generate slides');
      }

      if (data.error) {
        throw new Error(data.error);
      }

      const slides: Slide[] = data.slides;

       // Credits are now enforced server-side by the backend function.
       // No client-side deduction here to prevent bypass/double-charging.

      setState(prev => ({ 
        ...prev, 
        slides,
        isGenerating: false,
        generationProgress: 100,
        generationStep: 'Complete!',
        currentSlideIndex: 0,
        history: [slides],
        historyIndex: 0,
      }));

      toast({
        title: "Presentation generated!",
        description: `Created ${slides.length} slides using DeepSeek AI. You can now edit and customize them.`,
      });

      return slides;
    } catch (error) {
      clearInterval(progressInterval);
      setState(prev => ({ ...prev, isGenerating: false, generationProgress: 0 }));
      
      const errorMessage = error instanceof Error ? error.message : 'Something went wrong';
      toast({
        title: "Generation failed",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [state.prompt, state.settings, toast]);

  const updateSlide = useCallback((index: number, updates: Partial<Slide>) => {
    setState(prev => {
      const newSlides = prev.slides.map((slide, i) => 
        i === index ? { ...slide, ...updates } : slide
      );
      return { ...prev, slides: newSlides };
    });
  }, []);

  const addSlide = useCallback((afterIndex: number) => {
    const newSlide: Slide = {
      id: `slide_${Date.now()}`,
      type: 'content',
      title: 'New Slide',
      content: ['Add your content here'],
    };

    setState(prev => {
      const newSlides = [...prev.slides];
      newSlides.splice(afterIndex + 1, 0, newSlide);
      saveToHistory(newSlides);
      return { 
        ...prev, 
        slides: newSlides,
        currentSlideIndex: afterIndex + 1,
      };
    });
  }, [saveToHistory]);

  const deleteSlide = useCallback((index: number) => {
    setState(prev => {
      if (prev.slides.length <= 1) {
        toast({
          title: "Cannot delete",
          description: "You need at least one slide.",
          variant: "destructive",
        });
        return prev;
      }

      const newSlides = prev.slides.filter((_, i) => i !== index);
      saveToHistory(newSlides);
      return { 
        ...prev, 
        slides: newSlides,
        currentSlideIndex: Math.min(prev.currentSlideIndex, newSlides.length - 1),
      };
    });
  }, [saveToHistory, toast]);

  const duplicateSlide = useCallback((index: number) => {
    setState(prev => {
      const slideToDuplicate = prev.slides[index];
      const newSlide = { 
        ...slideToDuplicate, 
        id: `slide_${Date.now()}`,
      };
      const newSlides = [...prev.slides];
      newSlides.splice(index + 1, 0, newSlide);
      saveToHistory(newSlides);
      return { 
        ...prev, 
        slides: newSlides,
        currentSlideIndex: index + 1,
      };
    });
  }, [saveToHistory]);

  const reorderSlides = useCallback((fromIndex: number, toIndex: number) => {
    setState(prev => {
      const newSlides = [...prev.slides];
      const [removed] = newSlides.splice(fromIndex, 1);
      newSlides.splice(toIndex, 0, removed);
      saveToHistory(newSlides);
      return { ...prev, slides: newSlides };
    });
  }, [saveToHistory]);

  const undo = useCallback(() => {
    setState(prev => {
      if (prev.historyIndex <= 0) return prev;
      const newIndex = prev.historyIndex - 1;
      return {
        ...prev,
        slides: prev.history[newIndex],
        historyIndex: newIndex,
      };
    });
  }, []);

  const redo = useCallback(() => {
    setState(prev => {
      if (prev.historyIndex >= prev.history.length - 1) return prev;
      const newIndex = prev.historyIndex + 1;
      return {
        ...prev,
        slides: prev.history[newIndex],
        historyIndex: newIndex,
      };
    });
  }, []);

  const canUndo = state.historyIndex > 0;
  const canRedo = state.historyIndex < state.history.length - 1;

  return {
    ...state,
    setPrompt,
    setSettings,
    setSelectedTemplate,
    setCurrentSlideIndex,
    generate,
    updateSlide,
    addSlide,
    deleteSlide,
    duplicateSlide,
    reorderSlides,
    undo,
    redo,
    canUndo,
    canRedo,
    loadPresentation,
  };
};
