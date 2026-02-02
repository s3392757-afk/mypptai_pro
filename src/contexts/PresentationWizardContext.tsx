import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Slide, GeneratorSettings, SlideType } from '@/types/slides';

export interface OutlineItem {
  id: string;
  type: SlideType;
  title: string;
  keyPoints: string[];
}

interface PresentationWizardState {
  step: 'create' | 'outline' | 'templates' | 'editor';
  prompt: string;
  settings: GeneratorSettings;
  outline: OutlineItem[];
  selectedTemplate: string;
  slides: Slide[];
  isGenerating: boolean;
  isGeneratingOutline: boolean;
  currentGeneratingIndex: number;
  presentationId: string | null;
  presentationTitle: string;
}

interface PresentationWizardContextType extends PresentationWizardState {
  setPrompt: (prompt: string) => void;
  setSettings: (settings: Partial<GeneratorSettings>) => void;
  setOutline: (outline: OutlineItem[]) => void;
  updateOutlineItem: (index: number, updates: Partial<OutlineItem>) => void;
  addOutlineItem: (afterIndex: number) => void;
  removeOutlineItem: (index: number) => void;
  reorderOutlineItems: (fromIndex: number, toIndex: number) => void;
  setSelectedTemplate: (templateId: string) => void;
  setSlides: (slides: Slide[]) => void;
  addSlide: (slide: Slide) => void;
  updateSlide: (index: number, updates: Partial<Slide>) => void;
  setIsGenerating: (isGenerating: boolean) => void;
  setIsGeneratingOutline: (isGenerating: boolean) => void;
  setCurrentGeneratingIndex: (index: number) => void;
  setStep: (step: PresentationWizardState['step']) => void;
  setPresentationId: (id: string | null) => void;
  setPresentationTitle: (title: string) => void;
  reset: () => void;
}

const defaultSettings: GeneratorSettings = {
  slideCount: 0,
  style: '',
  aspectRatio: '16:9',
  includeImages: true,
};

const initialState: PresentationWizardState = {
  step: 'create',
  prompt: '',
  settings: defaultSettings,
  outline: [],
  selectedTemplate: 'corporate',
  slides: [],
  isGenerating: false,
  isGeneratingOutline: false,
  currentGeneratingIndex: -1,
  presentationId: null,
  presentationTitle: '',
};

const PresentationWizardContext = createContext<PresentationWizardContextType | undefined>(undefined);

export const PresentationWizardProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<PresentationWizardState>(initialState);

  const setPrompt = useCallback((prompt: string) => {
    setState(prev => ({ ...prev, prompt }));
  }, []);

  const setSettings = useCallback((settings: Partial<GeneratorSettings>) => {
    setState(prev => ({ ...prev, settings: { ...prev.settings, ...settings } }));
  }, []);

  const setOutline = useCallback((outline: OutlineItem[]) => {
    setState(prev => ({ ...prev, outline }));
  }, []);

  const updateOutlineItem = useCallback((index: number, updates: Partial<OutlineItem>) => {
    setState(prev => ({
      ...prev,
      outline: prev.outline.map((item, i) => i === index ? { ...item, ...updates } : item),
    }));
  }, []);

  const addOutlineItem = useCallback((afterIndex: number) => {
    const newItem: OutlineItem = {
      id: `outline-${Date.now()}`,
      type: 'content',
      title: 'New Slide',
      keyPoints: ['Add your content here'],
    };
    setState(prev => ({
      ...prev,
      outline: [
        ...prev.outline.slice(0, afterIndex + 1),
        newItem,
        ...prev.outline.slice(afterIndex + 1),
      ],
    }));
  }, []);

  const removeOutlineItem = useCallback((index: number) => {
    setState(prev => ({
      ...prev,
      outline: prev.outline.filter((_, i) => i !== index),
    }));
  }, []);

  const reorderOutlineItems = useCallback((fromIndex: number, toIndex: number) => {
    setState(prev => {
      const newOutline = [...prev.outline];
      const [removed] = newOutline.splice(fromIndex, 1);
      newOutline.splice(toIndex, 0, removed);
      return { ...prev, outline: newOutline };
    });
  }, []);

  const setSelectedTemplate = useCallback((templateId: string) => {
    setState(prev => ({ ...prev, selectedTemplate: templateId }));
  }, []);

  const setSlides = useCallback((slides: Slide[]) => {
    setState(prev => ({ ...prev, slides }));
  }, []);

  const addSlide = useCallback((slide: Slide) => {
    setState(prev => ({ ...prev, slides: [...prev.slides, slide] }));
  }, []);

  const updateSlide = useCallback((index: number, updates: Partial<Slide>) => {
    setState(prev => ({
      ...prev,
      slides: prev.slides.map((slide, i) => i === index ? { ...slide, ...updates } : slide),
    }));
  }, []);

  const setIsGenerating = useCallback((isGenerating: boolean) => {
    setState(prev => ({ ...prev, isGenerating }));
  }, []);

  const setIsGeneratingOutline = useCallback((isGenerating: boolean) => {
    setState(prev => ({ ...prev, isGeneratingOutline: isGenerating }));
  }, []);

  const setCurrentGeneratingIndex = useCallback((index: number) => {
    setState(prev => ({ ...prev, currentGeneratingIndex: index }));
  }, []);

  const setStep = useCallback((step: PresentationWizardState['step']) => {
    setState(prev => ({ ...prev, step }));
  }, []);

  const setPresentationId = useCallback((id: string | null) => {
    setState(prev => ({ ...prev, presentationId: id }));
  }, []);

  const setPresentationTitle = useCallback((title: string) => {
    setState(prev => ({ ...prev, presentationTitle: title }));
  }, []);

  const reset = useCallback(() => {
    setState(initialState);
  }, []);

  return (
    <PresentationWizardContext.Provider
      value={{
        ...state,
        setPrompt,
        setSettings,
        setOutline,
        updateOutlineItem,
        addOutlineItem,
        removeOutlineItem,
        reorderOutlineItems,
        setSelectedTemplate,
        setSlides,
        addSlide,
        updateSlide,
        setIsGenerating,
        setIsGeneratingOutline,
        setCurrentGeneratingIndex,
        setStep,
        setPresentationId,
        setPresentationTitle,
        reset,
      }}
    >
      {children}
    </PresentationWizardContext.Provider>
  );
};

export const usePresentationWizard = () => {
  const context = useContext(PresentationWizardContext);
  if (!context) {
    throw new Error('usePresentationWizard must be used within PresentationWizardProvider');
  }
  return context;
};
