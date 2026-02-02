import { Slide } from "@/types/slides";
import { getTemplate } from "@/lib/templates";
import { Button } from "@/components/ui/button";
import { Plus, GripVertical, Copy, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface SlideThumbnailsProps {
  slides: Slide[];
  currentIndex: number;
  setCurrentIndex: (index: number) => void;
  templateId: string;
  onAddSlide: (afterIndex: number) => void;
  onDeleteSlide: (index: number) => void;
  onDuplicateSlide: (index: number) => void;
}

const SlideThumbnails = ({
  slides,
  currentIndex,
  setCurrentIndex,
  templateId,
  onAddSlide,
  onDeleteSlide,
  onDuplicateSlide,
}: SlideThumbnailsProps) => {
  const template = getTemplate(templateId);

  return (
    <div className="border-t border-border/30 bg-muted/30">
      <div className="flex items-center gap-3 p-4 overflow-x-auto">
        {slides.map((slide, index) => (
          <div key={slide.id} className="relative group flex-shrink-0">
            <button
              onClick={() => setCurrentIndex(index)}
              className={cn(
                "w-32 aspect-video rounded-lg overflow-hidden border-2 transition-all duration-200",
                currentIndex === index
                  ? "border-primary ring-2 ring-primary/20"
                  : "border-border/50 hover:border-primary/50"
              )}
              style={{ background: template.preview }}
            >
              {/* Mini content preview */}
              <div className="w-full h-full flex flex-col items-center justify-center p-2">
                <div 
                  className="w-3/4 h-1.5 rounded mb-1"
                  style={{ backgroundColor: template.colors.primary + '80' }}
                />
                {slide.type !== 'title' && slide.type !== 'closing' && (
                  <>
                    <div 
                      className="w-1/2 h-1 rounded mb-0.5"
                      style={{ backgroundColor: template.colors.text + '40' }}
                    />
                    <div 
                      className="w-2/3 h-1 rounded"
                      style={{ backgroundColor: template.colors.text + '40' }}
                    />
                  </>
                )}
              </div>

              {/* Slide number */}
              <div className="absolute bottom-1 left-1 text-[10px] font-medium px-1.5 py-0.5 rounded bg-black/50 text-white">
                {index + 1}
              </div>
            </button>

            {/* Hover actions */}
            <div className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="w-6 h-6 bg-background shadow-md"
                onClick={(e) => {
                  e.stopPropagation();
                  onDuplicateSlide(index);
                }}
              >
                <Copy className="w-3 h-3" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="w-6 h-6 bg-background shadow-md text-destructive hover:text-destructive"
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteSlide(index);
                }}
              >
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>

            {/* Drag handle */}
            <div className="absolute left-1 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab">
              <GripVertical className="w-3 h-3 text-white/70" />
            </div>
          </div>
        ))}

        {/* Add slide button */}
        <button
          onClick={() => onAddSlide(slides.length - 1)}
          className="w-32 aspect-video rounded-lg border-2 border-dashed border-border/50 hover:border-primary/50 flex items-center justify-center text-muted-foreground hover:text-primary transition-colors flex-shrink-0"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

export default SlideThumbnails;
