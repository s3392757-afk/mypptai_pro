import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import SlideRenderer from "@/components/generator/SlideRenderer";
import DeleteConfirmDialog from "@/components/DeleteConfirmDialog";
import { Slide } from "@/types/slides";
import { Copy, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ThumbnailsDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  slides: Slide[];
  currentSlideIndex: number;
  selectedTemplate: string;
  aspectRatio: "16:9" | "4:3" | "1:1";
  onSlideSelect: (index: number) => void;
  onAddSlide: () => void;
  onDuplicateSlide: (index: number) => void;
  onDeleteSlide: (index: number) => void;
}

const ThumbnailsDrawer = ({
  open,
  onOpenChange,
  slides,
  currentSlideIndex,
  selectedTemplate,
  aspectRatio,
  onSlideSelect,
  onAddSlide,
  onDuplicateSlide,
  onDeleteSlide,
}: ThumbnailsDrawerProps) => {
  const [deleteSlideIndex, setDeleteSlideIndex] = useState<number | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const handleDeleteClick = (index: number) => {
    setDeleteSlideIndex(index);
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = () => {
    if (deleteSlideIndex !== null) {
      onDeleteSlide(deleteSlideIndex);
      setShowDeleteDialog(false);
      setDeleteSlideIndex(null);
    }
  };

  return (
    <>
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[70vh] p-0">
        <SheetHeader className="px-4 py-3 border-b">
          <SheetTitle className="text-base">Slides ({slides.length})</SheetTitle>
        </SheetHeader>
        <ScrollArea className="h-[calc(70vh-60px)]">
          <div className="p-4 grid grid-cols-2 gap-3">
            {slides.map((slide, index) => (
              <div
                key={slide.id}
                className={cn(
                  "relative group cursor-pointer rounded-lg overflow-hidden border-2 transition-all",
                  index === currentSlideIndex
                    ? "border-primary ring-2 ring-primary/20"
                    : "border-transparent hover:border-primary/50"
                )}
                onClick={() => {
                  onSlideSelect(index);
                  onOpenChange(false);
                }}
              >
                <div className="relative w-full aspect-video bg-card rounded overflow-hidden">
                  <div
                    className="absolute inset-0"
                    style={{
                      transform: "scale(0.2)",
                      transformOrigin: "top left",
                      width: `${100 / 0.2}%`,
                      height: `${100 / 0.2}%`,
                    }}
                  >
                    <SlideRenderer
                      slide={slide}
                      templateId={selectedTemplate}
                      aspectRatio={aspectRatio}
                    />
                  </div>
                </div>
                <div className="absolute bottom-1 left-1 px-1.5 py-0.5 bg-background/80 rounded text-xs font-medium">
                  {index + 1}
                </div>
                <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-6 w-6"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDuplicateSlide(index);
                    }}
                  >
                    <Copy className="w-3 h-3" />
                  </Button>
                  {slides.length > 1 && (
                    <Button
                      variant="destructive"
                      size="icon"
                      className="h-6 w-6"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteClick(index);
                      }}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
            <Button
              variant="outline"
              className="w-full aspect-video border-dashed flex flex-col gap-1"
              onClick={() => {
                onAddSlide();
                onOpenChange(false);
              }}
            >
              <Plus className="w-4 h-4" />
              <span className="text-xs">Add Slide</span>
            </Button>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>

    <DeleteConfirmDialog
      open={showDeleteDialog}
      onOpenChange={setShowDeleteDialog}
      onConfirm={handleConfirmDelete}
      title="Delete Slide?"
      description="This slide will be removed from your presentation. This action cannot be undone."
    />
    </>
  );
};

export default ThumbnailsDrawer;
