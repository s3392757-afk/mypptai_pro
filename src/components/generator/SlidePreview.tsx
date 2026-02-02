import { Slide, GeneratorSettings } from "@/types/slides";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Maximize2, ZoomIn, ZoomOut } from "lucide-react";
import SlideRenderer from "./SlideRenderer";
import { useState } from "react";

interface SlidePreviewProps {
  slides: Slide[];
  currentIndex: number;
  setCurrentIndex: (index: number) => void;
  templateId: string;
  aspectRatio: GeneratorSettings['aspectRatio'];
}

const SlidePreview = ({ 
  slides, 
  currentIndex, 
  setCurrentIndex, 
  templateId,
  aspectRatio,
}: SlidePreviewProps) => {
  const [zoom, setZoom] = useState(100);
  const currentSlide = slides[currentIndex];

  const goToPrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const goToNext = () => {
    if (currentIndex < slides.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 25, 200));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 25, 50));
  };

  if (!currentSlide) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-muted-foreground">No slides to display</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-4 border-b border-border/30">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={handleZoomOut} disabled={zoom <= 50}>
            <ZoomOut className="w-4 h-4" />
          </Button>
          <span className="text-sm text-muted-foreground w-12 text-center">{zoom}%</span>
          <Button variant="ghost" size="icon" onClick={handleZoomIn} disabled={zoom >= 200}>
            <ZoomIn className="w-4 h-4" />
          </Button>
        </div>

        <span className="text-sm text-muted-foreground">
          Slide {currentIndex + 1} of {slides.length}
        </span>

        <Button variant="ghost" size="icon">
          <Maximize2 className="w-4 h-4" />
        </Button>
      </div>

      {/* Main Preview Area */}
      <div className="flex-1 flex items-center justify-center p-8 bg-muted/20 overflow-auto">
        <div 
          className="transition-transform duration-200"
          style={{ transform: `scale(${zoom / 100})` }}
        >
          <div className="w-[800px] max-w-full">
            <SlideRenderer 
              slide={currentSlide} 
              templateId={templateId}
              aspectRatio={aspectRatio}
            />
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-center gap-4 p-4 border-t border-border/30">
        <Button 
          variant="ghost" 
          size="icon"
          onClick={goToPrev}
          disabled={currentIndex === 0}
        >
          <ChevronLeft className="w-5 h-5" />
        </Button>

        <div className="flex items-center gap-1">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={`w-2 h-2 rounded-full transition-colors ${
                i === currentIndex ? 'bg-primary' : 'bg-muted-foreground/30 hover:bg-muted-foreground/50'
              }`}
            />
          ))}
        </div>

        <Button 
          variant="ghost" 
          size="icon"
          onClick={goToNext}
          disabled={currentIndex === slides.length - 1}
        >
          <ChevronRight className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
};

export default SlidePreview;
