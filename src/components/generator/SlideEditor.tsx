import { Slide, SlideType } from "@/types/slides";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Edit3, Plus, Trash2, GripVertical, Search, X } from "lucide-react";
import ImageSearch from "./ImageSearch";

interface SlideEditorProps {
  slide: Slide;
  onUpdate: (updates: Partial<Slide>) => void;
}

const SlideEditor = ({ slide, onUpdate }: SlideEditorProps) => {
  const updateContent = (index: number, value: string) => {
    if (!slide.content) return;
    const newContent = [...slide.content];
    newContent[index] = value;
    onUpdate({ content: newContent });
  };

  const addContentItem = () => {
    const newContent = [...(slide.content || []), 'New bullet point'];
    onUpdate({ content: newContent });
  };

  const removeContentItem = (index: number) => {
    if (!slide.content) return;
    const newContent = slide.content.filter((_, i) => i !== index);
    onUpdate({ content: newContent });
  };

  const updateColumn = (column: 'left' | 'right', index: number, value: string) => {
    const key = column === 'left' ? 'leftColumn' : 'rightColumn';
    const currentColumn = slide[key] || [];
    const newColumn = [...currentColumn];
    newColumn[index] = value;
    onUpdate({ [key]: newColumn });
  };

  const handleImageSelect = (imageUrl: string) => {
    onUpdate({ imageUrl });
  };

  const clearImage = () => {
    onUpdate({ imageUrl: undefined });
  };

  // Determine if this slide type can have an image
  const canHaveImage = ['image', 'title', 'closing', 'content'].includes(slide.type);

  return (
    <div className="h-full overflow-y-auto p-4 space-y-6">
      <div className="flex items-center gap-2 mb-2">
        <Edit3 className="w-5 h-5 text-primary" />
        <h2 className="font-display font-semibold text-foreground">Edit Slide</h2>
      </div>

      {/* Slide Type */}
      <div className="space-y-2">
        <Label>Slide Type</Label>
        <Select
          value={slide.type}
          onValueChange={(value: SlideType) => onUpdate({ type: value })}
        >
          <SelectTrigger className="bg-muted/50 border-border/50">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="title">Title Slide</SelectItem>
            <SelectItem value="content">Content Slide</SelectItem>
            <SelectItem value="two-column">Two Column</SelectItem>
            <SelectItem value="image">Image Slide</SelectItem>
            <SelectItem value="quote">Quote Slide</SelectItem>
            <SelectItem value="closing">Closing Slide</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Title */}
      <div className="space-y-2">
        <Label>Title</Label>
        <Input
          value={slide.title}
          onChange={(e) => onUpdate({ title: e.target.value })}
          className="bg-muted/50 border-border/50"
          placeholder="Slide title..."
        />
      </div>

      {/* Subtitle (for title/closing slides) */}
      {(slide.type === 'title' || slide.type === 'closing') && (
        <div className="space-y-2">
          <Label>Subtitle</Label>
          <Input
            value={slide.subtitle || ''}
            onChange={(e) => onUpdate({ subtitle: e.target.value })}
            className="bg-muted/50 border-border/50"
            placeholder="Subtitle..."
          />
        </div>
      )}

      {/* Quote Author (for quote slides) */}
      {slide.type === 'quote' && (
        <div className="space-y-2">
          <Label>Quote Author</Label>
          <Input
            value={slide.quoteAuthor || ''}
            onChange={(e) => onUpdate({ quoteAuthor: e.target.value })}
            className="bg-muted/50 border-border/50"
            placeholder="Author name..."
          />
        </div>
      )}

      {/* Content bullets (for content/image/closing slides) */}
      {(slide.type === 'content' || slide.type === 'image' || slide.type === 'closing') && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Content</Label>
            <Button variant="ghost" size="sm" onClick={addContentItem}>
              <Plus className="w-4 h-4 mr-1" />
              Add
            </Button>
          </div>
          <div className="space-y-2">
            {slide.content?.map((item, index) => (
              <div key={index} className="flex items-center gap-2 group">
                <GripVertical className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 cursor-grab" />
                <Input
                  value={item}
                  onChange={(e) => updateContent(index, e.target.value)}
                  className="flex-1 bg-muted/50 border-border/50"
                />
                <Button 
                  variant="ghost" 
                  size="icon"
                  className="opacity-0 group-hover:opacity-100 text-destructive hover:text-destructive"
                  onClick={() => removeContentItem(index)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Two-column content */}
      {slide.type === 'two-column' && (
        <>
          <div className="space-y-2">
            <Label>Left Column</Label>
            <div className="space-y-2">
              {slide.leftColumn?.map((item, index) => (
                <Input
                  key={index}
                  value={item}
                  onChange={(e) => updateColumn('left', index, e.target.value)}
                  className="bg-muted/50 border-border/50"
                />
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label>Right Column</Label>
            <div className="space-y-2">
              {slide.rightColumn?.map((item, index) => (
                <Input
                  key={index}
                  value={item}
                  onChange={(e) => updateColumn('right', index, e.target.value)}
                  className="bg-muted/50 border-border/50"
                />
              ))}
            </div>
          </div>
        </>
      )}

      {/* Image Section - available for multiple slide types */}
      {canHaveImage && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Slide Image</Label>
            <ImageSearch 
              onSelect={handleImageSelect}
              currentImage={slide.imageUrl}
              trigger={
                <Button variant="outline" size="sm" className="gap-2">
                  <Search className="w-4 h-4" />
                  Search
                </Button>
              }
            />
          </div>
          
          <Input
            value={slide.imageUrl || ''}
            onChange={(e) => onUpdate({ imageUrl: e.target.value })}
            className="bg-muted/50 border-border/50"
            placeholder="Image URL or search above..."
          />
          
          {slide.imageUrl && (
            <div className="relative mt-2 rounded-lg overflow-hidden border border-border/50 group">
              <img 
                src={slide.imageUrl} 
                alt="Slide preview"
                className="w-full h-32 object-cover"
                onError={(e) => {
                  e.currentTarget.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect fill="%23ddd" width="100" height="100"/><text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="%23999">Image error</text></svg>';
                }}
              />
              <Button
                variant="destructive"
                size="icon"
                className="absolute top-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={clearImage}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SlideEditor;
