import { useState, useRef, useCallback, useEffect } from "react";
import { Slide, SlideTemplate } from "@/types/slides";
import { getTemplate } from "@/lib/templates";
import { Quote } from "lucide-react";
import FloatingToolbar from "./FloatingToolbar";
import ImageSearch from "./ImageSearch";

interface EditableSlideRendererProps {
  slide: Slide;
  templateId: string;
  aspectRatio?: '16:9' | '4:3' | '1:1';
  onUpdate: (updates: Partial<Slide>) => void;
}

interface ActiveField {
  id: string;
  content: string;
  contentType: 'title' | 'subtitle' | 'bullet' | 'quote' | 'image';
  context?: string;
  position: { x: number; y: number };
  onChange: (value: string) => void;
}

interface EditableFieldProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  style?: React.CSSProperties;
  tag?: 'h1' | 'h2' | 'p' | 'blockquote' | 'cite' | 'span';
  contentType: 'title' | 'subtitle' | 'bullet' | 'quote';
  context?: string;
  onActivate: (field: ActiveField) => void;
  isActive: boolean;
}

const EditableField = ({ 
  id,
  value, 
  onChange, 
  className, 
  style, 
  tag: Tag = 'p',
  contentType,
  context,
  onActivate,
  isActive
}: EditableFieldProps) => {
  const ref = useRef<HTMLElement>(null);

  const handleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onActivate({
      id,
      content: value,
      contentType,
      context,
      position: { x: e.clientX, y: e.clientY },
      onChange
    });
  }, [id, value, contentType, context, onChange, onActivate]);

  const handleBlur = useCallback((e: React.FocusEvent<HTMLElement>) => {
    const newValue = e.currentTarget.innerText;
    if (newValue !== value) {
      onChange(newValue);
    }
  }, [value, onChange]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      (e.target as HTMLElement).blur();
    }
  }, []);

  const dynamicStyle: React.CSSProperties = {
    ...style,
    cursor: 'text',
    outline: isActive ? '2px solid hsl(var(--primary))' : 'none',
    outlineOffset: '2px',
    borderRadius: '4px',
    transition: 'outline 0.15s ease',
  };

  return (
    <Tag
      ref={ref as any}
      className={`${className} hover:bg-primary/5 transition-colors`}
      style={dynamicStyle}
      contentEditable
      suppressContentEditableWarning
      onClick={handleClick}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
    >
      {value}
    </Tag>
  );
};

const EditableSlideRenderer = ({ slide, templateId, aspectRatio = '16:9', onUpdate }: EditableSlideRendererProps) => {
  const template = getTemplate(templateId);
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeField, setActiveField] = useState<ActiveField | null>(null);
  const [showImageSearch, setShowImageSearch] = useState(false);
  
  const aspectClasses = {
    '16:9': 'aspect-video',
    '4:3': 'aspect-[4/3]',
    '1:1': 'aspect-square',
  };

  // Close toolbar when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (activeField && containerRef.current) {
        const target = e.target as Node;
        const toolbar = document.querySelector('[data-floating-toolbar]');
        if (!containerRef.current.contains(target) && !toolbar?.contains(target)) {
          setActiveField(null);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [activeField]);

  const handleActivateField = useCallback((field: ActiveField) => {
    // Close any existing toolbar and open the new one
    setActiveField(field);
  }, []);

  const handleApplyImprovement = useCallback((newContent: string) => {
    if (activeField) {
      activeField.onChange(newContent);
      setActiveField(null);
    }
  }, [activeField]);

  const handleImageClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveField({
      id: 'image',
      content: slide.imageUrl || '',
      contentType: 'image',
      position: { x: e.clientX, y: e.clientY },
      onChange: (url: string) => onUpdate({ imageUrl: url })
    });
  }, [slide.imageUrl, onUpdate]);

  const handleImageChange = useCallback(() => {
    setActiveField(null);
    setShowImageSearch(true);
  }, []);

  const handleImageSelect = useCallback((imageUrl: string) => {
    onUpdate({ imageUrl });
    setShowImageSearch(false);
  }, [onUpdate]);

  const handleImageRemove = useCallback(() => {
    onUpdate({ imageUrl: undefined });
    setActiveField(null);
  }, [onUpdate]);

  // Auto-fit text utilities
  const getTitleSize = (text: string) => {
    const len = text?.length || 0;
    if (len > 80) return 'text-xl md:text-2xl';
    if (len > 50) return 'text-2xl md:text-3xl';
    if (len > 30) return 'text-3xl md:text-4xl';
    return 'text-3xl md:text-5xl';
  };

  const getContentSize = (items: string[]) => {
    const maxLen = Math.max(...(items?.map(i => i.length) || [0]));
    const count = items?.length || 0;
    if (count > 6 || maxLen > 100) return 'text-xs md:text-sm';
    if (count > 4 || maxLen > 60) return 'text-sm md:text-base';
    return 'text-base md:text-lg';
  };

  const updateContent = (index: number, value: string) => {
    const newContent = [...(slide.content || [])];
    newContent[index] = value;
    onUpdate({ content: newContent });
  };

  const updateColumn = (column: 'left' | 'right', index: number, value: string) => {
    const key = column === 'left' ? 'leftColumn' : 'rightColumn';
    const newColumn = [...(slide[key] || [])];
    newColumn[index] = value;
    onUpdate({ [key]: newColumn });
  };

  const renderSlideContent = () => {
    switch (slide.type) {
      case 'title':
        return (
          <div className="flex flex-col items-center justify-center h-full text-center px-8 md:px-12 overflow-hidden">
            <EditableField
              id="title"
              value={slide.title}
              onChange={(v) => onUpdate({ title: v })}
              className={`${getTitleSize(slide.title)} font-bold mb-4 leading-tight line-clamp-3`}
              style={{ color: template.colors.text, fontFamily: template.font.heading }}
              tag="h1"
              contentType="title"
              onActivate={handleActivateField}
              isActive={activeField?.id === 'title'}
            />
            {slide.subtitle && (
              <EditableField
                id="subtitle"
                value={slide.subtitle}
                onChange={(v) => onUpdate({ subtitle: v })}
                className="text-base md:text-xl opacity-80 line-clamp-2"
                style={{ color: template.colors.secondary, fontFamily: template.font.body }}
                tag="p"
                contentType="subtitle"
                context={slide.title}
                onActivate={handleActivateField}
                isActive={activeField?.id === 'subtitle'}
              />
            )}
          </div>
        );

      case 'content':
        return (
          <div className="flex flex-col h-full px-6 md:px-10 py-6 md:py-8 overflow-hidden">
            <EditableField
              id="title"
              value={slide.title}
              onChange={(v) => onUpdate({ title: v })}
              className="text-xl md:text-3xl font-bold mb-4 md:mb-6 line-clamp-2"
              style={{ color: template.colors.text, fontFamily: template.font.heading }}
              tag="h2"
              contentType="title"
              onActivate={handleActivateField}
              isActive={activeField?.id === 'title'}
            />
            {slide.content && (
              <ul className="space-y-2 md:space-y-3 flex-1 overflow-hidden">
                {slide.content.map((item, i) => (
                  <li 
                    key={i}
                    className={`flex items-start gap-2 md:gap-3 ${getContentSize(slide.content || [])}`}
                    style={{ color: template.colors.text, fontFamily: template.font.body }}
                  >
                    <span 
                      className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full mt-1.5 md:mt-2 flex-shrink-0"
                      style={{ backgroundColor: template.colors.primary }}
                    />
                    <EditableField
                      id={`content-${i}`}
                      value={item}
                      onChange={(v) => updateContent(i, v)}
                      className="line-clamp-2 flex-1"
                      style={{}}
                      tag="span"
                      contentType="bullet"
                      context={slide.title}
                      onActivate={handleActivateField}
                      isActive={activeField?.id === `content-${i}`}
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
        );

      case 'two-column':
        return (
          <div className="flex flex-col h-full px-6 md:px-10 py-6 md:py-8 overflow-hidden">
            <EditableField
              id="title"
              value={slide.title}
              onChange={(v) => onUpdate({ title: v })}
              className="text-xl md:text-3xl font-bold mb-4 md:mb-6 line-clamp-2"
              style={{ color: template.colors.text, fontFamily: template.font.heading }}
              tag="h2"
              contentType="title"
              onActivate={handleActivateField}
              isActive={activeField?.id === 'title'}
            />
            <div className="flex-1 grid grid-cols-2 gap-4 md:gap-8 overflow-hidden">
              <div className="space-y-2 md:space-y-3 overflow-hidden">
                {slide.leftColumn?.map((item, i) => (
                  <div 
                    key={i}
                    className="text-xs md:text-base flex items-start gap-2"
                    style={{ color: template.colors.text, fontFamily: template.font.body }}
                  >
                    <span 
                      className="w-1 h-1 md:w-1.5 md:h-1.5 rounded-full mt-1.5 md:mt-2 flex-shrink-0"
                      style={{ backgroundColor: template.colors.primary }}
                    />
                    <EditableField
                      id={`left-${i}`}
                      value={item}
                      onChange={(v) => updateColumn('left', i, v)}
                      className="line-clamp-2 flex-1"
                      style={{}}
                      tag="span"
                      contentType="bullet"
                      context={slide.title}
                      onActivate={handleActivateField}
                      isActive={activeField?.id === `left-${i}`}
                    />
                  </div>
                ))}
              </div>
              <div className="space-y-2 md:space-y-3 overflow-hidden">
                {slide.rightColumn?.map((item, i) => (
                  <div 
                    key={i}
                    className="text-xs md:text-base flex items-start gap-2"
                    style={{ color: template.colors.text, fontFamily: template.font.body }}
                  >
                    <span 
                      className="w-1 h-1 md:w-1.5 md:h-1.5 rounded-full mt-1.5 md:mt-2 flex-shrink-0"
                      style={{ backgroundColor: template.colors.secondary }}
                    />
                    <EditableField
                      id={`right-${i}`}
                      value={item}
                      onChange={(v) => updateColumn('right', i, v)}
                      className="line-clamp-2 flex-1"
                      style={{}}
                      tag="span"
                      contentType="bullet"
                      context={slide.title}
                      onActivate={handleActivateField}
                      isActive={activeField?.id === `right-${i}`}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'image':
        return (
          <div className="flex h-full overflow-hidden">
            <div className="flex-1 flex flex-col px-6 md:px-8 py-6 md:py-8 overflow-hidden">
              <EditableField
                id="title"
                value={slide.title}
                onChange={(v) => onUpdate({ title: v })}
                className="text-lg md:text-2xl font-bold mb-3 md:mb-4 line-clamp-2"
                style={{ color: template.colors.text, fontFamily: template.font.heading }}
                tag="h2"
                contentType="title"
                onActivate={handleActivateField}
                isActive={activeField?.id === 'title'}
              />
              {slide.content && (
                <ul className="space-y-1.5 md:space-y-2 overflow-hidden">
                  {slide.content.map((item, i) => (
                    <li 
                      key={i}
                      className="text-xs md:text-sm flex items-start gap-2"
                      style={{ color: template.colors.text, fontFamily: template.font.body }}
                    >
                      <span 
                        className="w-1 h-1 md:w-1.5 md:h-1.5 rounded-full mt-1 md:mt-1.5 flex-shrink-0"
                        style={{ backgroundColor: template.colors.primary }}
                      />
                      <EditableField
                        id={`content-${i}`}
                        value={item}
                        onChange={(v) => updateContent(i, v)}
                        className="line-clamp-2 flex-1"
                        style={{}}
                        tag="span"
                        contentType="bullet"
                        context={slide.title}
                        onActivate={handleActivateField}
                        isActive={activeField?.id === `content-${i}`}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div 
              className={`w-2/5 bg-black/20 flex items-center justify-center overflow-hidden cursor-pointer transition-all hover:ring-2 hover:ring-primary/50 ${activeField?.id === 'image' ? 'ring-2 ring-primary' : ''}`}
              onClick={handleImageClick}
            >
              {slide.imageUrl ? (
                <img 
                  src={slide.imageUrl} 
                  alt={slide.title}
                  className="w-full h-full object-cover pointer-events-none"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <div className="text-center opacity-50" style={{ color: template.colors.text }}>
                  <p className="text-sm">Click to add image</p>
                </div>
              )}
            </div>
          </div>
        );

      case 'quote':
        return (
          <div className="flex flex-col items-center justify-center h-full text-center px-10 md:px-16 overflow-hidden">
            <Quote 
              className="w-8 h-8 md:w-12 md:h-12 mb-4 md:mb-6 opacity-50"
              style={{ color: template.colors.primary }}
            />
            <EditableField
              id="title"
              value={slide.title}
              onChange={(v) => onUpdate({ title: v })}
              className="text-lg md:text-2xl italic mb-4 md:mb-6 leading-relaxed line-clamp-4"
              style={{ color: template.colors.text, fontFamily: template.font.body }}
              tag="blockquote"
              contentType="quote"
              onActivate={handleActivateField}
              isActive={activeField?.id === 'title'}
            />
            {slide.quoteAuthor && (
              <EditableField
                id="quoteAuthor"
                value={slide.quoteAuthor}
                onChange={(v) => onUpdate({ quoteAuthor: v })}
                className="text-sm md:text-base not-italic opacity-80"
                style={{ color: template.colors.secondary }}
                tag="cite"
                contentType="subtitle"
                context={slide.title}
                onActivate={handleActivateField}
                isActive={activeField?.id === 'quoteAuthor'}
              />
            )}
          </div>
        );

      case 'closing':
        return (
          <div className="flex flex-col items-center justify-center h-full text-center px-8 md:px-12 overflow-hidden">
            <EditableField
              id="title"
              value={slide.title}
              onChange={(v) => onUpdate({ title: v })}
              className={`${getTitleSize(slide.title)} font-bold mb-3 md:mb-4 line-clamp-2`}
              style={{ color: template.colors.text, fontFamily: template.font.heading }}
              tag="h1"
              contentType="title"
              onActivate={handleActivateField}
              isActive={activeField?.id === 'title'}
            />
            {slide.subtitle && (
              <EditableField
                id="subtitle"
                value={slide.subtitle}
                onChange={(v) => onUpdate({ subtitle: v })}
                className="text-base md:text-xl mb-6 md:mb-8 opacity-80 line-clamp-2"
                style={{ color: template.colors.secondary, fontFamily: template.font.body }}
                tag="p"
                contentType="subtitle"
                context={slide.title}
                onActivate={handleActivateField}
                isActive={activeField?.id === 'subtitle'}
              />
            )}
            {slide.content && (
              <div className="space-y-1 md:space-y-2 overflow-hidden">
                {slide.content.map((item, i) => (
                  <EditableField
                    key={i}
                    id={`content-${i}`}
                    value={item}
                    onChange={(v) => updateContent(i, v)}
                    className="text-xs md:text-sm opacity-70 line-clamp-1"
                    style={{ color: template.colors.text, fontFamily: template.font.body }}
                    tag="p"
                    contentType="bullet"
                    context={slide.title}
                    onActivate={handleActivateField}
                    isActive={activeField?.id === `content-${i}`}
                  />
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
      ref={containerRef}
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
      
      {/* Single floating toolbar for the active field */}
      {activeField && (
        <FloatingToolbar
          content={activeField.content}
          context={activeField.context}
          onApply={handleApplyImprovement}
          position={activeField.position}
          isVisible={true}
          onClose={() => setActiveField(null)}
          contentType={activeField.contentType}
          onImageChange={handleImageChange}
          onImageRemove={handleImageRemove}
        />
      )}
      
      {/* Image search dialog */}
      <ImageSearch
        onSelect={handleImageSelect}
        currentImage={slide.imageUrl}
        open={showImageSearch}
        onOpenChange={setShowImageSearch}
      />
    </div>
  );
};

export default EditableSlideRenderer;