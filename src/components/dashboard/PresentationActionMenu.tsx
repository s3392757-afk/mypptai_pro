import { MoreVertical, Eye, Pencil, Download, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from '@/components/ui/dropdown-menu';

interface PresentationActionMenuProps {
  onView: () => void;
  onEdit: () => void;
  onDownloadPDF: () => void;
  onDownloadPPTX: () => void;
  onDelete: () => void;
}

export const PresentationActionMenu = ({
  onView,
  onEdit,
  onDownloadPDF,
  onDownloadPPTX,
  onDelete,
}: PresentationActionMenuProps) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-10 w-10 shrink-0 touch-manipulation"
          onClick={(e) => e.stopPropagation()}
        >
          <MoreVertical className="w-5 h-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={onView} className="py-3">
          <Eye className="w-4 h-4 mr-3" />
          View
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onEdit} className="py-3">
          <Pencil className="w-4 h-4 mr-3" />
          Edit
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="py-3">
            <Download className="w-4 h-4 mr-3" />
            Download
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem onClick={onDownloadPDF} className="py-3">
              PDF
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onDownloadPPTX} className="py-3">
              PowerPoint
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem 
          onClick={onDelete}
          className="text-destructive focus:text-destructive py-3"
        >
          <Trash2 className="w-4 h-4 mr-3" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
