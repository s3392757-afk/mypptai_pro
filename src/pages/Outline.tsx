import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { usePresentationWizard, OutlineItem } from "@/contexts/PresentationWizardContext";
import { useAuth } from "@/hooks/useAuth";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  ArrowRight,
  Plus,
  Trash2,
  GripVertical,
} from "lucide-react";
import { SlideType } from "@/types/slides";
import { cn } from "@/lib/utils";
import StepIndicator from "@/components/wizard/StepIndicator";
import SEOHead from "@/components/SEOHead";
import { AppHeader } from "@/components/layout/AppHeader";

const slideTypeLabels: Record<SlideType, string> = {
  title: "Title Slide",
  content: "Content Slide",
  image: "Image Slide",
  quote: "Quote Slide",
  "two-column": "Two Column",
  closing: "Closing Slide",
};

const wizardSteps = [
  { id: "create", label: "Create" },
  { id: "outline", label: "Outline" },
  { id: "template", label: "Template" },
  { id: "editor", label: "Editor" },
];

const Outline = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { settings: siteSettings } = useSiteSettings();
  const {
    prompt,
    outline,
    updateOutlineItem,
    addOutlineItem,
    removeOutlineItem,
    setStep,
  } = usePresentationWizard();

  useEffect(() => {
    if (!user) {
      navigate('/auth');
    } else if (outline.length === 0) {
      navigate('/create');
    }
  }, [user, outline, navigate]);

  const handleContinue = () => {
    setStep('templates');
    navigate('/templates');
  };

  const handleBack = () => {
    setStep('create');
    navigate('/create');
  };

  const handleKeyPointChange = (itemIndex: number, pointIndex: number, value: string) => {
    const item = outline[itemIndex];
    const newKeyPoints = [...item.keyPoints];
    newKeyPoints[pointIndex] = value;
    updateOutlineItem(itemIndex, { keyPoints: newKeyPoints });
  };

  const handleAddKeyPoint = (itemIndex: number) => {
    const item = outline[itemIndex];
    updateOutlineItem(itemIndex, { keyPoints: [...item.keyPoints, ''] });
  };

  const handleRemoveKeyPoint = (itemIndex: number, pointIndex: number) => {
    const item = outline[itemIndex];
    const newKeyPoints = item.keyPoints.filter((_, i) => i !== pointIndex);
    updateOutlineItem(itemIndex, { keyPoints: newKeyPoints });
  };

  if (!user || outline.length === 0) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <SEOHead 
        title={`Review Outline - ${siteSettings.app_name}`}
        description="Review and customize your presentation outline before generating slides."
        noIndex={true}
      />
      
      {/* Background Decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-gradient-to-br from-primary/15 to-secondary/15 rounded-full blur-3xl opacity-50" />
        <div className="absolute top-1/3 -right-40 w-80 h-80 bg-gradient-to-tl from-secondary/20 to-primary/20 rounded-full blur-3xl opacity-40" />
        <div className="absolute -bottom-20 left-1/4 w-64 h-64 bg-gradient-to-t from-primary/10 to-secondary/10 rounded-full blur-2xl opacity-30" />
      </div>

      {/* Header */}
      <AppHeader />

      {/* Main Content */}
      <main className="relative container mx-auto px-4 py-6 sm:py-12 max-w-4xl">
        {/* Step indicator */}
        <StepIndicator steps={wizardSteps} currentStep={1} />

        {/* Title */}
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground mb-2">
            Review Your Outline
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-lg mx-auto">
            Edit slide titles and key points. Add or remove slides as needed.
          </p>
          <p className="text-xs sm:text-sm text-muted-foreground mt-2 italic px-4 py-2 rounded-full bg-muted/30 inline-block">
            "{prompt.slice(0, 60)}{prompt.length > 60 ? '...' : ''}"
          </p>
        </div>

        {/* Outline Cards */}
        <div className="space-y-3 sm:space-y-4 mb-6 sm:mb-8">
          {outline.map((item, index) => (
            <Card
              key={item.id}
              className="group relative p-3 sm:p-5 border border-border/50 bg-card/80 backdrop-blur-sm hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300"
            >
              {/* Hover gradient effect */}
              <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
              
              <div className="relative flex items-start gap-2 sm:gap-4">
                {/* Drag Handle & Number */}
                <div className="flex flex-col items-center gap-2 pt-2">
                  <GripVertical className="w-4 h-4 text-muted-foreground/50 cursor-grab hidden sm:block hover:text-primary transition-colors" />
                  <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg bg-gradient-to-br from-primary to-secondary text-primary-foreground flex items-center justify-center text-xs sm:text-sm font-semibold shadow-md shadow-primary/20">
                    {index + 1}
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 space-y-3 min-w-0">
                  {/* Title & Type */}
                  <div className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-3">
                    <div className="flex-1">
                      <Input
                        value={item.title}
                        onChange={(e) => updateOutlineItem(index, { title: e.target.value })}
                        className="font-semibold text-base sm:text-lg border-none px-0 h-auto focus-visible:ring-0 bg-transparent"
                        placeholder="Slide title..."
                      />
                    </div>
                    <Select
                      value={item.type}
                      onValueChange={(value: SlideType) => updateOutlineItem(index, { type: value })}
                    >
                      <SelectTrigger className="w-full sm:w-36 border-border/50 bg-background/50">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(slideTypeLabels).map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Key Points */}
                  <div className="space-y-2">
                    <span className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
                      Key Points
                    </span>
                    {item.keyPoints.map((point, pointIndex) => (
                      <div key={pointIndex} className="flex items-center gap-2 group/point">
                        <span className="text-primary">•</span>
                        <Input
                          value={point}
                          onChange={(e) => handleKeyPointChange(index, pointIndex, e.target.value)}
                          className="flex-1 h-8 text-sm border-border/50 bg-background/50 focus:border-primary"
                          placeholder="Add a key point..."
                        />
                        {item.keyPoints.length > 1 && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 shrink-0 opacity-0 group-hover/point:opacity-100 transition-opacity text-destructive hover:text-destructive hover:bg-destructive/10"
                            onClick={() => handleRemoveKeyPoint(index, pointIndex)}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        )}
                      </div>
                    ))}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs h-7 text-primary hover:text-primary hover:bg-primary/10"
                      onClick={() => handleAddKeyPoint(index)}
                    >
                      <Plus className="w-3 h-3 mr-1" />
                      Add point
                    </Button>
                  </div>
                </div>

                {/* Delete Slide */}
                {outline.length > 1 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive/70 hover:text-destructive hover:bg-destructive/10 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => removeOutlineItem(index)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </Card>
          ))}

          {/* Add Slide Button */}
          <Button
            variant="outline"
            className="w-full h-12 sm:h-14 border-dashed border-2 border-border/50 hover:border-primary/50 hover:bg-primary/5 transition-all duration-300"
            onClick={() => addOutlineItem(outline.length - 1)}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Slide
          </Button>
        </div>

        {/* Navigation */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-0 sm:items-center sm:justify-between">
          <Button variant="outline" onClick={handleBack} className="w-full sm:w-auto order-2 sm:order-1 border-border/50">
            <ArrowLeft className="w-4 h-4 mr-2" />
            <span>Back</span>
          </Button>
          <Button 
            size="lg" 
            onClick={handleContinue} 
            className="w-full sm:w-auto order-1 sm:order-2 bg-gradient-to-r from-primary to-secondary hover:opacity-90 shadow-lg shadow-primary/30 text-white"
          >
            <span>Continue</span>
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </main>
    </div>
  );
};

export default Outline;