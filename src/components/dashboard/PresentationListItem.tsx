import { Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Checkbox } from '@/components/ui/checkbox';
import { PresentationActionMenu } from './PresentationActionMenu';
import { SlideTemplate } from '@/types/slides';
import { cn } from '@/lib/utils';

interface PresentationListItemProps {
  id: string;
  title: string;
  slideCount: number;
  updatedAt: string;
  createdAt: string;
  template: SlideTemplate;
  isSelected: boolean;
  isSelecting: boolean;
  onSelect: (id: string) => void;
  onView: () => void;
  onEdit: () => void;
  onDownloadPDF: () => void;
  onDownloadPPTX: () => void;
  onDelete: () => void;
}

export const PresentationListItem = ({
  id,
  title,
  slideCount,
  updatedAt,
  template,
  isSelected,
  isSelecting,
  onSelect,
  onView,
  onEdit,
  onDownloadPDF,
  onDownloadPPTX,
  onDelete,
}: PresentationListItemProps) => {
  const handleRowClick = () => {
    if (isSelecting) {
      onSelect(id);
    } else {
      onEdit();
    }
  };

  return (
    <div 
      className={cn(
        "flex items-center gap-3 p-3 sm:p-4 rounded-lg border transition-all cursor-pointer touch-manipulation",
        isSelected 
          ? "border-primary bg-primary/5" 
          : "border-border/50 hover:border-primary/50 hover:bg-muted/50"
      )}
      onClick={handleRowClick}
    >
      {/* Checkbox */}
      <Checkbox
        checked={isSelected}
        onCheckedChange={() => onSelect(id)}
        onClick={(e) => e.stopPropagation()}
        className="h-6 w-6 shrink-0"
      />

      {/* Template preview thumbnail */}
      <div 
        className="w-12 h-8 sm:w-16 sm:h-10 rounded-md shrink-0"
        style={{ background: template.preview }}
      />

      {/* Title and info */}
      <div className="flex-1 min-w-0">
        <h3 className="font-medium text-foreground truncate text-sm sm:text-base">
          {title}
        </h3>
        <div className="flex items-center gap-2 sm:gap-3 text-xs text-muted-foreground">
          <span>{slideCount} slides</span>
          <span className="hidden sm:inline">•</span>
          <span className="hidden sm:inline">{template.name}</span>
        </div>
      </div>

      {/* Last modified */}
      <div className="hidden md:flex items-center gap-1.5 text-xs text-muted-foreground shrink-0">
        <Clock className="w-3 h-3" />
        {formatDistanceToNow(new Date(updatedAt), { addSuffix: true })}
      </div>

      {/* Actions */}
      <PresentationActionMenu
        onView={onView}
        onEdit={onEdit}
        onDownloadPDF={onDownloadPDF}
        onDownloadPPTX={onDownloadPPTX}
        onDelete={onDelete}
      />
    </div>
  );
};
