export type SlideType = 'title' | 'content' | 'image' | 'quote' | 'two-column' | 'closing';

export interface Slide {
  id: string;
  type: SlideType;
  title: string;
  subtitle?: string;
  content?: string[];
  imageUrl?: string;
  quoteAuthor?: string;
  leftColumn?: string[];
  rightColumn?: string[];
}

export interface SlideTemplate {
  id: string;
  name: string;
  description: string;
  preview: string;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    text: string;
    accent: string;
  };
  font: {
    heading: string;
    body: string;
  };
}

export interface GeneratorSettings {
  slideCount: number;
  style: 'professional' | 'academic' | 'student' | 'creative' | 'casual' | 'minimal' | '';
  aspectRatio: '16:9' | '4:3' | '1:1';
  includeImages: boolean;
}

export interface GeneratorState {
  slides: Slide[];
  currentSlideIndex: number;
  isGenerating: boolean;
  generationProgress: number;
  generationStep: string;
  settings: GeneratorSettings;
  prompt: string;
  selectedTemplate: string;
  history: Slide[][];
  historyIndex: number;
}
