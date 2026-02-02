import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { Slide } from "@/types/slides";
import { slideTemplates } from "@/lib/templates";
import { Check, Image, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";

const slideTypes = [
  { value: "title", label: "Title Slide" },
  { value: "content", label: "Content" },
  { value: "two-column", label: "Two Column" },
  { value: "image", label: "Image" },
  { value: "quote", label: "Quote" },
  { value: "closing", label: "Closing" },
];

interface SettingsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentSlide: Slide | null;
  selectedTemplate: string;
  onSlideUpdate: (updates: Partial<Slide>) => void;
  onTemplateSelect: (templateId: string) => void;
  onOpenImageSearch: () => void;
}

const SettingsSheet = ({
  open,
  onOpenChange,
  currentSlide,
  selectedTemplate,
  onSlideUpdate,
  onTemplateSelect,
  onOpenImageSearch,
}: SettingsSheetProps) => {
  if (!currentSlide) return null;

  const updateContent = (index: number, value: string) => {
    const newContent = [...(currentSlide.content || [])];
    newContent[index] = value;
    onSlideUpdate({ content: newContent });
  };

  const addContentItem = () => {
    const newContent = [...(currentSlide.content || []), ""];
    onSlideUpdate({ content: newContent });
  };

  const removeContentItem = (index: number) => {
    const newContent = (currentSlide.content || []).filter((_, i) => i !== index);
    onSlideUpdate({ content: newContent });
  };

  const updateColumn = (column: "leftColumn" | "rightColumn", index: number, value: string) => {
    const newColumn = [...(currentSlide[column] || [])];
    newColumn[index] = value;
    onSlideUpdate({ [column]: newColumn });
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[80vh] p-0">
        <SheetHeader className="px-4 py-3 border-b">
          <SheetTitle className="text-base">Slide Settings</SheetTitle>
        </SheetHeader>
        <ScrollArea className="h-[calc(80vh-60px)]">
          <div className="p-4 space-y-6">
            {/* Template Selection */}
            <div className="space-y-3">
              <Label className="text-sm font-semibold">Template</Label>
              <div className="grid grid-cols-3 gap-2">
                {slideTemplates.slice(0, 6).map((template) => (
                  <button
                    key={template.id}
                    onClick={() => onTemplateSelect(template.id)}
                    className={cn(
                      "relative rounded-lg overflow-hidden border-2 transition-all",
                      selectedTemplate === template.id
                        ? "border-primary ring-2 ring-primary/30"
                        : "border-border hover:border-primary/50"
                    )}
                  >
                    <div
                      className="w-full aspect-video"
                      style={{ background: template.preview }}
                    />
                    {selectedTemplate === template.id && (
                      <div className="absolute top-1 right-1 w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 text-primary-foreground" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Slide Layout */}
            <div className="space-y-3">
              <Label className="text-sm font-semibold">Slide Layout</Label>
              <Select
                value={currentSlide.type || "content"}
                onValueChange={(value) => onSlideUpdate({ type: value as Slide["type"] })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {slideTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Content Editor */}
            <div className="space-y-3">
              <Label className="text-sm font-semibold">Content</Label>

              {/* Title */}
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Title</Label>
                <Input
                  value={currentSlide.title || ""}
                  onChange={(e) => onSlideUpdate({ title: e.target.value })}
                  placeholder="Slide title"
                />
              </div>

              {/* Subtitle for title/closing slides */}
              {(currentSlide.type === "title" || currentSlide.type === "closing") && (
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Subtitle</Label>
                  <Input
                    value={currentSlide.subtitle || ""}
                    onChange={(e) => onSlideUpdate({ subtitle: e.target.value })}
                    placeholder="Subtitle"
                  />
                </div>
              )}

              {/* Quote for quote slides */}
              {currentSlide.type === "quote" && (
                <>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">Quote</Label>
                    <Textarea
                      value={currentSlide.title || ""}
                      onChange={(e) => onSlideUpdate({ title: e.target.value })}
                      placeholder="Enter quote"
                      rows={3}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">Author</Label>
                    <Input
                      value={currentSlide.quoteAuthor || ""}
                      onChange={(e) => onSlideUpdate({ quoteAuthor: e.target.value })}
                      placeholder="Quote author"
                    />
                  </div>
                </>
              )}

              {/* Content items for content slides */}
              {currentSlide.type === "content" && (
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Bullet Points</Label>
                  {(currentSlide.content || []).map((item, index) => (
                    <div key={index} className="flex gap-1.5">
                      <Input
                        value={item}
                        onChange={(e) => updateContent(index, e.target.value)}
                        placeholder={`Point ${index + 1}`}
                        className="flex-1"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 shrink-0"
                        onClick={() => removeContentItem(index)}
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}
                  <Button variant="outline" size="sm" onClick={addContentItem} className="w-full">
                    <Plus className="w-3 h-3 mr-1" />
                    Add Point
                  </Button>
                </div>
              )}

              {/* Two-column content */}
              {currentSlide.type === "two-column" && (
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">Left Column</Label>
                    {(currentSlide.leftColumn || []).map((item, index) => (
                      <Input
                        key={index}
                        value={item}
                        onChange={(e) => updateColumn("leftColumn", index, e.target.value)}
                        placeholder={`Point ${index + 1}`}
                      />
                    ))}
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">Right Column</Label>
                    {(currentSlide.rightColumn || []).map((item, index) => (
                      <Input
                        key={index}
                        value={item}
                        onChange={(e) => updateColumn("rightColumn", index, e.target.value)}
                        placeholder={`Point ${index + 1}`}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Image Settings */}
            {(currentSlide.type === "image" || currentSlide.type === "content") && (
              <div className="space-y-3">
                <Label className="text-sm font-semibold">Image</Label>
                {currentSlide.imageUrl ? (
                  <div className="relative">
                    <img
                      src={currentSlide.imageUrl}
                      alt="Slide image"
                      className="w-full aspect-video object-cover rounded-lg"
                    />
                    <Button
                      variant="destructive"
                      size="icon"
                      className="absolute top-2 right-2 h-6 w-6"
                      onClick={() => onSlideUpdate({ imageUrl: undefined })}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    className="w-full gap-2"
                    onClick={() => {
                      onOpenImageSearch();
                      onOpenChange(false);
                    }}
                  >
                    <Image className="w-4 h-4" />
                    Add Image
                  </Button>
                )}
              </div>
            )}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
};

export default SettingsSheet;
