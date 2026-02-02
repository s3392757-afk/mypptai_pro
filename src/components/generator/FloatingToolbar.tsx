import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { 
  Sparkles, 
  Briefcase, 
  Zap, 
  FileText, 
  ListPlus,
  Lightbulb,
  Loader2,
  Check,
  X,
  ImagePlus,
  Trash2
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface FloatingToolbarProps {
  content: string;
  context?: string;
  onApply: (newContent: string) => void;
  position: { x: number; y: number };
  isVisible: boolean;
  onClose: () => void;
  contentType: 'title' | 'subtitle' | 'bullet' | 'quote' | 'image';
  onImageChange?: () => void;
  onImageRemove?: () => void;
}

type ImprovementType = 'professional' | 'engaging' | 'simplify' | 'expand' | 'title';

const FloatingToolbar = ({
  content,
  context,
  onApply,
  position,
  isVisible,
  onClose,
  contentType,
  onImageChange,
  onImageRemove
}: FloatingToolbarProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [loadingType, setLoadingType] = useState<ImprovementType | null>(null);
  const { toast } = useToast();

  const handleImprove = async (type: ImprovementType) => {
    if (!content.trim()) return;
    
    setIsLoading(true);
    setLoadingType(type);
    setSuggestion(null);

    try {
      const { data, error } = await supabase.functions.invoke('improve-content', {
        body: { content, type, context }
      });

      if (error) throw error;
      
      if (data?.improved) {
        setSuggestion(data.improved);
      }
    } catch (error) {
      console.error('Error improving content:', error);
      toast({
        title: "Improvement failed",
        description: "Could not improve content. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
      setLoadingType(null);
    }
  };

  const handleAccept = () => {
    if (suggestion) {
      onApply(suggestion);
      setSuggestion(null);
      onClose();
    }
  };

  const handleReject = () => {
    setSuggestion(null);
  };

  if (!isVisible) return null;

  // For image content type, show image-specific options
  if (contentType === 'image') {
    return (
      <div 
        data-floating-toolbar
        className="fixed z-50 animate-in fade-in-0 zoom-in-95"
        style={{ 
          left: Math.min(position.x, window.innerWidth - 200), 
          top: Math.max(position.y - 50, 10) 
        }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="bg-popover border border-border rounded-lg shadow-xl p-2">
          <div className="flex items-center gap-1">
            <Button 
              size="sm" 
              variant="ghost" 
              className="gap-1"
              onClick={(e) => {
                e.stopPropagation();
                onImageChange?.();
              }}
            >
              <ImagePlus className="w-4 h-4 text-primary" />
              Change
            </Button>
            <Button 
              size="sm" 
              variant="ghost" 
              className="gap-1 text-destructive hover:text-destructive"
              onClick={(e) => {
                e.stopPropagation();
                onImageRemove?.();
              }}
            >
              <Trash2 className="w-4 h-4" />
              Remove
            </Button>
            <Button size="sm" variant="ghost" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const options = [
    { type: 'professional' as ImprovementType, icon: Briefcase, label: 'Professional' },
    { type: 'engaging' as ImprovementType, icon: Zap, label: 'Engaging' },
    { type: 'simplify' as ImprovementType, icon: FileText, label: 'Simplify' },
    ...(contentType === 'bullet' ? [{ type: 'expand' as ImprovementType, icon: ListPlus, label: 'Expand' }] : []),
    ...(contentType === 'title' ? [{ type: 'title' as ImprovementType, icon: Lightbulb, label: 'Alt Titles' }] : []),
  ];

  // Prevent mousedown from propagating to document (which would close the toolbar)
  const handleMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <div 
      data-floating-toolbar
      className="fixed z-50 animate-in fade-in-0 zoom-in-95"
      style={{ 
        left: Math.min(position.x, window.innerWidth - 300), 
        top: Math.max(position.y - 50, 10) 
      }}
      onMouseDown={handleMouseDown}
    >
      <div className="bg-popover border border-border rounded-lg shadow-xl p-2">
        {suggestion ? (
          <div className="space-y-3 max-w-sm">
            <div className="text-sm font-medium text-muted-foreground">AI Suggestion:</div>
            <div className="text-sm p-3 bg-muted/50 rounded-md whitespace-pre-wrap max-h-40 overflow-y-auto">
              {suggestion}
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={handleAccept} className="flex-1">
                <Check className="w-3 h-3 mr-1" />
                Apply
              </Button>
              <Button size="sm" variant="outline" onClick={handleReject} className="flex-1">
                <X className="w-3 h-3 mr-1" />
                Discard
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-1">
            <Popover>
              <PopoverTrigger asChild>
                <Button size="sm" variant="ghost" className="gap-1">
                  <Sparkles className="w-4 h-4 text-primary" />
                  AI Improve
                </Button>
              </PopoverTrigger>
              <PopoverContent 
                className="w-48 p-2 bg-popover border-border" 
                side="top" 
                align="start"
                onPointerDownOutside={(e) => e.preventDefault()}
              >
                <div className="space-y-1">
                  {options.map(({ type, icon: Icon, label }) => (
                    <Button
                      key={type}
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleImprove(type);
                      }}
                      disabled={isLoading}
                    >
                      {loadingType === type ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Icon className="w-4 h-4 mr-2" />
                      )}
                      {label}
                    </Button>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
            <Button size="sm" variant="ghost" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default FloatingToolbar;
