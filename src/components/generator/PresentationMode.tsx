import { useState, useEffect, useCallback } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slide } from "@/types/slides";
import SlideRenderer from "./SlideRenderer";

interface PresentationModeProps {
  slides: Slide[];
  templateId: string;
  aspectRatio: '16:9' | '4:3' | '1:1';
  initialIndex?: number;
  onClose: () => void;
}

const PresentationMode = ({
  slides,
  templateId,
  aspectRatio,
  initialIndex = 0,
  onClose,
}: PresentationModeProps) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [showControls, setShowControls] = useState(true);

  const goToNext = useCallback(() => {
    if (currentIndex < slides.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  }, [currentIndex, slides.length]);

  const goToPrevious = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  }, [currentIndex]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
        case ' ':
        case 'Enter':
          e.preventDefault();
          goToNext();
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          e.preventDefault();
          goToPrevious();
          break;
        case 'Escape':
          e.preventDefault();
          onClose();
          break;
        case 'Home':
          e.preventDefault();
          setCurrentIndex(0);
          break;
        case 'End':
          e.preventDefault();
          setCurrentIndex(slides.length - 1);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goToNext, goToPrevious, onClose, slides.length]);

  // Auto-hide controls after inactivity
  useEffect(() => {
    let timeout: NodeJS.Timeout;

    const handleMouseMove = () => {
      setShowControls(true);
      clearTimeout(timeout);
      timeout = setTimeout(() => setShowControls(false), 3000);
    };

    window.addEventListener('mousemove', handleMouseMove);
    handleMouseMove(); // Start the timer

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      clearTimeout(timeout);
    };
  }, []);

  // Request fullscreen on mount
  useEffect(() => {
    const elem = document.documentElement;
    if (elem.requestFullscreen) {
      elem.requestFullscreen().catch(() => {
        // Fullscreen request failed, continue anyway
      });
    }

    return () => {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    };
  }, []);

  const currentSlide = slides[currentIndex];

  if (!currentSlide) return null;

  return (
    <div 
      className="fixed inset-0 z-50 bg-black flex items-center justify-center"
      onClick={goToNext}
    >
      {/* Slide Content */}
      <div className="w-full h-full flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-7xl">
          <SlideRenderer
            slide={currentSlide}
            templateId={templateId}
            aspectRatio={aspectRatio}
          />
        </div>
      </div>

      {/* Controls Overlay */}
      <div 
        className={`absolute inset-0 pointer-events-none transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* Close Button */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-4 right-4 pointer-events-auto text-white/70 hover:text-white hover:bg-white/10"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
        >
          <X className="w-6 h-6" />
        </Button>

        {/* Navigation Buttons */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-auto text-white/70 hover:text-white hover:bg-white/10 w-12 h-12 disabled:opacity-20"
          onClick={(e) => {
            e.stopPropagation();
            goToPrevious();
          }}
          disabled={currentIndex === 0}
        >
          <ChevronLeft className="w-8 h-8" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-auto text-white/70 hover:text-white hover:bg-white/10 w-12 h-12 disabled:opacity-20"
          onClick={(e) => {
            e.stopPropagation();
            goToNext();
          }}
          disabled={currentIndex === slides.length - 1}
        >
          <ChevronRight className="w-8 h-8" />
        </Button>

        {/* Progress Indicator */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-auto">
          <div className="flex items-center gap-2 bg-black/50 backdrop-blur-sm rounded-full px-4 py-2">
            <span className="text-white/90 text-sm font-medium">
              {currentIndex + 1} / {slides.length}
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10">
          <div 
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / slides.length) * 100}%` }}
          />
        </div>

        {/* Keyboard Hints */}
        <div className="absolute bottom-4 right-4 pointer-events-auto">
          <div className="flex items-center gap-3 text-white/50 text-xs">
            <span>← → Navigate</span>
            <span>ESC Exit</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PresentationMode;
