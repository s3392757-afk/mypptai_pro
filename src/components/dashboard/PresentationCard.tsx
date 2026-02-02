import { Clock, Layers, Play, Pencil, Trash2, Download } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Checkbox } from '@/components/ui/checkbox';
import { Slide, SlideTemplate } from '@/types/slides';
import { cn } from '@/lib/utils';
import { SlideThumbnail } from './SlideThumbnail';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface PresentationCardProps {
  id: string;
  title: string;
  slideCount: number;
  updatedAt: string;
  template: SlideTemplate;
  firstSlide: Slide | null;
  isSelected: boolean;
  isSelecting: boolean;
  onSelect: (id: string) => void;
  onView: () => void;
  onEdit: () => void;
  onDownloadPDF: () => void;
  onDownloadPPTX: () => void;
  onDelete: () => void;
}

export const PresentationCard = ({
  id,
  title,
  slideCount,
  updatedAt,
  template,
  firstSlide,
  isSelected,
  isSelecting,
  onSelect,
  onView,
  onEdit,
  onDownloadPDF,
  onDownloadPPTX,
  onDelete,
}: PresentationCardProps) => {
  const handleCardClick = () => {
    if (isSelecting) {
      onSelect(id);
    } else {
      onEdit();
    }
  };

  return (
    <div 
      className={cn(
        "group relative rounded-xl border overflow-hidden bg-card transition-all duration-300",
        isSelected 
          ? "border-primary ring-2 ring-primary/20 shadow-lg shadow-primary/10" 
          : "border-border/50 hover:border-border hover:shadow-lg"
      )}
    >
      {/* Slide thumbnail preview - clickable */}
      <div 
        className="aspect-[16/10] relative overflow-hidden cursor-pointer"
        onClick={handleCardClick}
      >
        <SlideThumbnail slide={firstSlide} template={template} />
        
        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-200" />

        {/* Selection checkbox */}
        <div className={cn(
          "absolute top-2 left-2 z-10 transition-all duration-200",
          isSelecting ? "opacity-100 scale-100" : "opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100"
        )}>
          <Checkbox
            checked={isSelected}
            onCheckedChange={() => onSelect(id)}
            onClick={(e) => e.stopPropagation()}
            className="h-5 w-5 bg-background/95 backdrop-blur-sm border-2 shadow-md data-[state=checked]:bg-primary data-[state=checked]:border-primary"
          />
        </div>

        {/* Slide count badge */}
        <div className="absolute top-2 right-2 z-10">
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-sm text-[10px] font-medium text-white">
            <Layers className="w-3 h-3" />
            {slideCount}
          </div>
        </div>

        {/* Play button on hover */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
          <div className="w-12 h-12 rounded-full bg-background/90 backdrop-blur-sm flex items-center justify-center shadow-lg">
            <Play className="w-5 h-5 text-foreground ml-0.5" />
          </div>
        </div>
      </div>

      {/* Info section */}
      <div className="p-3 border-t border-border/30">
        <h3 
          className="font-semibold text-foreground text-sm leading-tight line-clamp-1 mb-1 cursor-pointer hover:text-primary transition-colors"
          onClick={handleCardClick}
        >
          {title}
        </h3>
        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <Clock className="w-3 h-3 shrink-0" />
          <span className="truncate">
            {formatDistanceToNow(new Date(updatedAt), { addSuffix: true })}
          </span>
        </div>
      </div>

      {/* Action footer */}
      <div className="px-2 pb-2 flex items-center justify-between gap-1">
        <TooltipProvider delayDuration={300}>
          <div className="flex items-center gap-0.5">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-primary/70 hover:text-primary hover:bg-primary/10"
                  onClick={(e) => {
                    e.stopPropagation();
                    onView();
                  }}
                >
                  <Play className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                Present
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-primary/70 hover:text-primary hover:bg-primary/10"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit();
                  }}
                >
                  <Pencil className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                Edit
              </TooltipContent>
            </Tooltip>

            <DropdownMenu>
              <Tooltip>
                <TooltipTrigger asChild>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-primary/70 hover:text-primary hover:bg-primary/10"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="text-xs">
                  Download
                </TooltipContent>
              </Tooltip>
              <DropdownMenuContent align="start" className="w-40">
                <DropdownMenuItem onClick={onDownloadPDF}>
                  Download PDF
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onDownloadPPTX}>
                  Download PPTX
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-destructive/70 hover:text-destructive hover:bg-destructive/10"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                }}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              Delete
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </div>
  );
};
