import { Slide, SlideTemplate } from "@/types/slides";
import { Quote, Presentation } from "lucide-react";

interface SlideThumbnailProps {
  slide: Slide | null;
  template: SlideTemplate;
}

export const SlideThumbnail = ({ slide, template }: SlideThumbnailProps) => {
  if (!slide) {
    return (
      <div 
        className="w-full h-full flex items-center justify-center"
        style={{ background: template.preview }}
      >
        <div className="flex flex-col items-center gap-2 opacity-40">
          <Presentation className="w-8 h-8" style={{ color: template.colors.text }} />
          <span className="text-[8px] font-medium" style={{ color: template.colors.text }}>No slides</span>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (slide.type) {
      case 'title':
      case 'closing':
        return (
          <div className="flex flex-col items-center justify-center h-full text-center px-3">
            <h1 
              className="text-[8px] sm:text-[10px] font-bold leading-tight line-clamp-2"
              style={{ color: template.colors.text, fontFamily: template.font.heading }}
            >
              {slide.title}
            </h1>
            {slide.subtitle && (
              <p 
                className="text-[5px] sm:text-[6px] opacity-70 mt-1 line-clamp-1"
                style={{ color: template.colors.secondary, fontFamily: template.font.body }}
              >
                {slide.subtitle}
              </p>
            )}
          </div>
        );

      case 'content':
      case 'two-column':
        return (
          <div className="flex flex-col h-full px-2 py-2">
            <h2 
              className="text-[6px] sm:text-[8px] font-bold mb-1 line-clamp-1"
              style={{ color: template.colors.text, fontFamily: template.font.heading }}
            >
              {slide.title}
            </h2>
            {slide.content && (
              <ul className="space-y-0.5">
                {slide.content.slice(0, 3).map((item, i) => (
                  <li 
                    key={i}
                    className="flex items-start gap-1 text-[4px] sm:text-[5px]"
                    style={{ color: template.colors.text, fontFamily: template.font.body }}
                  >
                    <span 
                      className="w-0.5 h-0.5 rounded-full mt-0.5 flex-shrink-0"
                      style={{ backgroundColor: template.colors.primary }}
                    />
                    <span className="line-clamp-1">{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );

      case 'image':
        return (
          <div className="flex h-full">
            <div className="flex-1 flex flex-col px-2 py-2">
              <h2 
                className="text-[5px] sm:text-[7px] font-bold mb-1 line-clamp-1"
                style={{ color: template.colors.text, fontFamily: template.font.heading }}
              >
                {slide.title}
              </h2>
              {slide.content && (
                <ul className="space-y-0.5">
                  {slide.content.slice(0, 2).map((item, i) => (
                    <li 
                      key={i}
                      className="text-[3px] sm:text-[4px] line-clamp-1"
                      style={{ color: template.colors.text, fontFamily: template.font.body }}
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="w-2/5 bg-black/20 flex items-center justify-center overflow-hidden">
              {slide.imageUrl && (
                <img 
                  src={slide.imageUrl} 
                  alt=""
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              )}
            </div>
          </div>
        );

      case 'quote':
        return (
          <div className="flex flex-col items-center justify-center h-full text-center px-3">
            <Quote 
              className="w-3 h-3 mb-1 opacity-50"
              style={{ color: template.colors.primary }}
            />
            <blockquote 
              className="text-[5px] sm:text-[6px] italic line-clamp-2"
              style={{ color: template.colors.text, fontFamily: template.font.body }}
            >
              "{slide.title}"
            </blockquote>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div 
      className="w-full h-full relative overflow-hidden"
      style={{ background: template.preview }}
    >
      {/* Background image for non-image slides */}
      {slide.imageUrl && slide.type !== 'image' && (
        <div className="absolute inset-0">
          <img 
            src={slide.imageUrl} 
            alt="" 
            className="w-full h-full object-cover opacity-30"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        </div>
      )}
      <div className="relative z-10 h-full">
        {renderContent()}
      </div>
    </div>
  );
};
