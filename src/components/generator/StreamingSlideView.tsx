import { useState, useEffect, useRef } from "react";
import { Slide } from "@/types/slides";
import { getTemplate } from "@/lib/templates";
import TypewriterText from "./TypewriterText";
import { cn } from "@/lib/utils";

interface StreamingSlideViewProps {
  slide: Slide;
  templateId: string;
  aspectRatio?: "16:9" | "4:3" | "1:1";
  onComplete?: () => void;
  isActive?: boolean;
}

const StreamingSlideView = ({
  slide,
  templateId,
  aspectRatio = "16:9",
  onComplete,
  isActive = true,
}: StreamingSlideViewProps) => {
  const template = getTemplate(templateId);
  const [titleComplete, setTitleComplete] = useState(false);
  const [subtitleComplete, setSubtitleComplete] = useState(false);
  const [contentComplete, setContentComplete] = useState(false);
  const hasTriggeredComplete = useRef(false);

  useEffect(() => {
    // Reset states when slide changes
    setTitleComplete(false);
    setSubtitleComplete(false);
    setContentComplete(false);
    hasTriggeredComplete.current = false;
  }, [slide.id]);

  useEffect(() => {
    // Check if all content is complete
    const hasSubtitle = slide.type === 'title' && slide.subtitle;
    const hasContent = slide.content && slide.content.length > 0;
    
    const allComplete = 
      titleComplete && 
      (!hasSubtitle || subtitleComplete) && 
      (!hasContent || contentComplete);

    if (allComplete && !hasTriggeredComplete.current && onComplete) {
      hasTriggeredComplete.current = true;
      // Small delay before triggering scroll
      setTimeout(() => {
        onComplete();
      }, 800);
    }
  }, [titleComplete, subtitleComplete, contentComplete, slide, onComplete]);

  const aspectClasses = {
    "16:9": "aspect-video",
    "4:3": "aspect-[4/3]",
    "1:1": "aspect-square",
  };

  const backgroundStyle = {
    background: template?.preview || "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  };

  const textColor = template?.colors?.text || "#ffffff";

  const renderContent = () => {
    if (!isActive) {
      // Static render for non-active slides
      return (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-4 sm:p-8 md:p-16 text-center overflow-hidden">
          <h1 
            className="text-lg sm:text-2xl md:text-4xl lg:text-5xl font-bold mb-2 sm:mb-4 leading-tight line-clamp-3"
            style={{ color: textColor }}
          >
            {slide.title}
          </h1>
          {slide.type === 'title' && slide.subtitle && (
            <p 
              className="text-sm sm:text-lg md:text-xl lg:text-2xl opacity-80 line-clamp-2"
              style={{ color: textColor }}
            >
              {slide.subtitle}
            </p>
          )}
          {slide.content && slide.content.length > 0 && (
            <div className="mt-3 sm:mt-6 space-y-1 sm:space-y-3 text-left max-w-2xl w-full overflow-hidden">
              {slide.content.slice(0, 5).map((item, idx) => (
                <p 
                  key={idx}
                  className="text-xs sm:text-base md:text-lg line-clamp-2"
                  style={{ color: textColor }}
                >
                  • {item}
                </p>
              ))}
            </div>
          )}
        </div>
      );
    }

    // Typewriter effect for active slide
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center p-4 sm:p-8 md:p-16 text-center overflow-hidden">
        <h1 
          className="text-lg sm:text-2xl md:text-4xl lg:text-5xl font-bold mb-2 sm:mb-4 leading-tight min-h-[1.2em] sm:min-h-[1.5em]"
          style={{ color: textColor }}
        >
          <TypewriterText 
            text={slide.title} 
            speed={25}
            onComplete={() => setTitleComplete(true)}
          />
        </h1>

        {slide.type === 'title' && slide.subtitle && titleComplete && (
          <p 
            className="text-sm sm:text-lg md:text-xl lg:text-2xl opacity-80 min-h-[1em] sm:min-h-[1.2em]"
            style={{ color: textColor }}
          >
            <TypewriterText 
              text={slide.subtitle} 
              speed={20}
              onComplete={() => setSubtitleComplete(true)}
            />
          </p>
        )}

        {slide.content && slide.content.length > 0 && titleComplete && (
          <ContentTypewriter 
            content={slide.content.slice(0, 5)}
            textColor={textColor}
            onComplete={() => setContentComplete(true)}
          />
        )}
      </div>
    );
  };

  return (
    <div 
      className={cn(
        aspectClasses[aspectRatio],
        "w-full rounded-xl sm:rounded-2xl overflow-hidden shadow-lg sm:shadow-2xl transition-all duration-500 relative"
      )}
      style={backgroundStyle}
    >
      {slide.imageUrl && (
        <div className="absolute inset-0">
          <img 
            src={slide.imageUrl} 
            alt="" 
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        </div>
      )}
      {renderContent()}
    </div>
  );
};

// Component for sequential content typewriting
const ContentTypewriter = ({
  content,
  textColor,
  onComplete,
}: {
  content: string[];
  textColor: string;
  onComplete: () => void;
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [completedItems, setCompletedItems] = useState<number[]>([]);

  const handleItemComplete = (index: number) => {
    setCompletedItems(prev => [...prev, index]);
    if (index < content.length - 1) {
      setTimeout(() => setCurrentIndex(index + 1), 200);
    } else {
      onComplete();
    }
  };

  return (
    <div className="mt-3 sm:mt-6 space-y-1 sm:space-y-3 text-left max-w-2xl w-full overflow-hidden">
      {content.map((item, idx) => (
        <div 
          key={idx}
          className={cn(
            "text-xs sm:text-base md:text-lg transition-opacity duration-300",
            idx <= currentIndex ? "opacity-100" : "opacity-0"
          )}
          style={{ color: textColor }}
        >
          {idx < currentIndex ? (
            <span className="line-clamp-2">• {item}</span>
          ) : idx === currentIndex ? (
            <span>
              • <TypewriterText 
                  text={item} 
                  speed={15}
                  onComplete={() => handleItemComplete(idx)}
                />
            </span>
          ) : null}
        </div>
      ))}
    </div>
  );
};

export default StreamingSlideView;
