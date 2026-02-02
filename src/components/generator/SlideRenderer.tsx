import { Slide, SlideTemplate } from "@/types/slides";
import { getTemplate } from "@/lib/templates";
import { Quote } from "lucide-react";

interface SlideRendererProps {
  slide: Slide;
  templateId: string;
  aspectRatio?: '16:9' | '4:3' | '1:1';
}

const SlideRenderer = ({ slide, templateId, aspectRatio = '16:9' }: SlideRendererProps) => {
  const template = getTemplate(templateId);
  
  const aspectClasses = {
    '16:9': 'aspect-video',
    '4:3': 'aspect-[4/3]',
    '1:1': 'aspect-square',
  };

  const renderSlideContent = () => {
    switch (slide.type) {
      case 'title':
        return (
          <div className="flex flex-col items-center justify-center h-full text-center px-12">
            <h1 
              className="text-3xl md:text-5xl font-bold mb-4 leading-tight"
              style={{ color: template.colors.text, fontFamily: template.font.heading }}
            >
              {slide.title}
            </h1>
            {slide.subtitle && (
              <p 
                className="text-lg md:text-xl opacity-80"
                style={{ color: template.colors.secondary, fontFamily: template.font.body }}
              >
                {slide.subtitle}
              </p>
            )}
          </div>
        );

      case 'content':
        return (
          <div className="flex flex-col h-full px-10 py-8">
            <h2 
              className="text-2xl md:text-3xl font-bold mb-6"
              style={{ color: template.colors.text, fontFamily: template.font.heading }}
            >
              {slide.title}
            </h2>
            {slide.content && (
              <ul className="space-y-3 flex-1">
                {slide.content.map((item, i) => (
                  <li 
                    key={i}
                    className="flex items-start gap-3 text-base md:text-lg"
                    style={{ color: template.colors.text, fontFamily: template.font.body }}
                  >
                    <span 
                      className="w-2 h-2 rounded-full mt-2 flex-shrink-0"
                      style={{ backgroundColor: template.colors.primary }}
                    />
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </div>
        );

      case 'two-column':
        return (
          <div className="flex flex-col h-full px-10 py-8">
            <h2 
              className="text-2xl md:text-3xl font-bold mb-6"
              style={{ color: template.colors.text, fontFamily: template.font.heading }}
            >
              {slide.title}
            </h2>
            <div className="flex-1 grid grid-cols-2 gap-8">
              <div className="space-y-3">
                {slide.leftColumn?.map((item, i) => (
                  <p 
                    key={i}
                    className="text-sm md:text-base flex items-start gap-2"
                    style={{ color: template.colors.text, fontFamily: template.font.body }}
                  >
                    <span 
                      className="w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0"
                      style={{ backgroundColor: template.colors.primary }}
                    />
                    {item}
                  </p>
                ))}
              </div>
              <div className="space-y-3">
                {slide.rightColumn?.map((item, i) => (
                  <p 
                    key={i}
                    className="text-sm md:text-base flex items-start gap-2"
                    style={{ color: template.colors.text, fontFamily: template.font.body }}
                  >
                    <span 
                      className="w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0"
                      style={{ backgroundColor: template.colors.secondary }}
                    />
                    {item}
                  </p>
                ))}
              </div>
            </div>
          </div>
        );

      case 'image':
        return (
          <div className="flex h-full">
            <div className="flex-1 flex flex-col px-8 py-8">
              <h2 
                className="text-2xl font-bold mb-4"
                style={{ color: template.colors.text, fontFamily: template.font.heading }}
              >
                {slide.title}
              </h2>
              {slide.content && (
                <ul className="space-y-2">
                  {slide.content.map((item, i) => (
                    <li 
                      key={i}
                      className="text-sm flex items-start gap-2"
                      style={{ color: template.colors.text, fontFamily: template.font.body }}
                    >
                      <span 
                        className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0"
                        style={{ backgroundColor: template.colors.primary }}
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="w-2/5 bg-black/20 flex items-center justify-center">
              {slide.imageUrl ? (
                <img 
                  src={slide.imageUrl} 
                  alt={slide.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <div className="text-center opacity-50" style={{ color: template.colors.text }}>
                  <p className="text-sm">Image placeholder</p>
                </div>
              )}
            </div>
          </div>
        );

      case 'quote':
        return (
          <div className="flex flex-col items-center justify-center h-full text-center px-16">
            <Quote 
              className="w-12 h-12 mb-6 opacity-50"
              style={{ color: template.colors.primary }}
            />
            <blockquote 
              className="text-xl md:text-2xl italic mb-6 leading-relaxed"
              style={{ color: template.colors.text, fontFamily: template.font.body }}
            >
              "{slide.title}"
            </blockquote>
            {slide.quoteAuthor && (
              <cite 
                className="text-base not-italic opacity-80"
                style={{ color: template.colors.secondary }}
              >
                — {slide.quoteAuthor}
              </cite>
            )}
          </div>
        );

      case 'closing':
        return (
          <div className="flex flex-col items-center justify-center h-full text-center px-12">
            <h1 
              className="text-4xl md:text-5xl font-bold mb-4"
              style={{ color: template.colors.text, fontFamily: template.font.heading }}
            >
              {slide.title}
            </h1>
            {slide.subtitle && (
              <p 
                className="text-xl mb-8 opacity-80"
                style={{ color: template.colors.secondary, fontFamily: template.font.body }}
              >
                {slide.subtitle}
              </p>
            )}
            {slide.content && (
              <div className="space-y-2">
                {slide.content.map((item, i) => (
                  <p 
                    key={i}
                    className="text-sm opacity-70"
                    style={{ color: template.colors.text, fontFamily: template.font.body }}
                  >
                    {item}
                  </p>
                ))}
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div 
      className={`${aspectClasses[aspectRatio]} w-full rounded-lg overflow-hidden shadow-2xl relative`}
      style={{ background: template.preview }}
    >
      {/* Background image overlay for Canva-like effect */}
      {slide.imageUrl && slide.type !== 'image' && (
        <div className="absolute inset-0">
          <img 
            src={slide.imageUrl} 
            alt="" 
            className="w-full h-full object-cover opacity-30"
            crossOrigin="anonymous"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        </div>
      )}
      <div className="relative z-10 h-full">
        {renderSlideContent()}
      </div>
    </div>
  );
};

export default SlideRenderer;
