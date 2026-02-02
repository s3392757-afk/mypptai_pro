import { slideTemplates } from "@/lib/templates";
import { Check, Palette } from "lucide-react";
import { cn } from "@/lib/utils";

interface TemplateGalleryProps {
  selectedTemplate: string;
  setSelectedTemplate: (id: string) => void;
  disabled?: boolean;
}

const TemplateGallery = ({ selectedTemplate, setSelectedTemplate, disabled }: TemplateGalleryProps) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Palette className="w-5 h-5 text-primary" />
        <h2 className="font-display font-semibold text-foreground">Template</h2>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {slideTemplates.map((template) => (
          <button
            key={template.id}
            onClick={() => setSelectedTemplate(template.id)}
            disabled={disabled}
            className={cn(
              "relative group rounded-xl overflow-hidden border-2 transition-all duration-200",
              selectedTemplate === template.id
                ? "border-primary ring-2 ring-primary/20"
                : "border-border/50 hover:border-primary/50",
              disabled && "opacity-50 cursor-not-allowed"
            )}
          >
            {/* Preview */}
            <div 
              className="aspect-video w-full"
              style={{ background: template.preview }}
            >
              {/* Mini slide preview */}
              <div className="w-full h-full flex items-center justify-center p-2">
                <div className="w-full h-full rounded bg-black/20 backdrop-blur-sm flex flex-col items-center justify-center gap-1 p-2">
                  <div 
                    className="w-3/4 h-2 rounded"
                    style={{ backgroundColor: template.colors.primary }}
                  />
                  <div 
                    className="w-1/2 h-1 rounded opacity-60"
                    style={{ backgroundColor: template.colors.text }}
                  />
                </div>
              </div>
            </div>

            {/* Label */}
            <div className="p-2 bg-muted/50">
              <p className="text-xs font-medium text-foreground truncate">{template.name}</p>
              <p className="text-[10px] text-muted-foreground truncate">{template.description}</p>
            </div>

            {/* Selected indicator */}
            {selectedTemplate === template.id && (
              <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                <Check className="w-3 h-3 text-primary-foreground" />
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default TemplateGallery;
