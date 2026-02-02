import { Download, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface BulkActionBarProps {
  selectedCount: number;
  onClearSelection: () => void;
  onBulkDelete: () => void;
  onBulkDownloadPDF: () => void;
  onBulkDownloadPPTX: () => void;
}

export const BulkActionBar = ({
  selectedCount,
  onClearSelection,
  onBulkDelete,
  onBulkDownloadPDF,
  onBulkDownloadPPTX,
}: BulkActionBarProps) => {
  if (selectedCount === 0) return null;

  return (
    <div className="fixed bottom-4 left-2 right-2 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 z-50 animate-in slide-in-from-bottom-4 duration-200">
      <div className="flex items-center justify-between gap-3 bg-card border border-border shadow-elevated rounded-xl px-4 py-3">
        <span className="text-sm font-medium text-foreground whitespace-nowrap">
          {selectedCount} selected
        </span>

        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" className="h-10 w-10 touch-manipulation">
                <Download className="w-5 h-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center" side="top" className="mb-2">
              <DropdownMenuItem onClick={onBulkDownloadPDF} className="py-3">
                Download as PDF
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onBulkDownloadPPTX} className="py-3">
                Download as PowerPoint
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button 
            variant="destructive" 
            size="icon"
            onClick={onBulkDelete}
            className="h-10 w-10 touch-manipulation"
          >
            <Trash2 className="w-5 h-5" />
          </Button>

          <Button 
            variant="ghost" 
            size="icon"
            onClick={onClearSelection}
            className="h-10 w-10 touch-manipulation"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
};
