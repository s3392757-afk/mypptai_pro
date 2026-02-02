import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { usePresentationWizard } from "@/contexts/PresentationWizardContext";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { slideTemplates } from "@/lib/templates";
import {
  ArrowLeft,
  Sparkles,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";
import StepIndicator from "@/components/wizard/StepIndicator";
import { AppHeader } from "@/components/layout/AppHeader";

const wizardSteps = [
  { id: "create", label: "Create" },
  { id: "outline", label: "Outline" },
  { id: "template", label: "Template" },
  { id: "editor", label: "Editor" },
];

const Templates = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    outline,
    selectedTemplate,
    setSelectedTemplate,
    setStep,
  } = usePresentationWizard();

  useEffect(() => {
    if (!user) {
      navigate('/auth');
    } else if (outline.length === 0) {
      navigate('/create');
    }
  }, [user, outline, navigate]);

  const handleGenerate = () => {
    setStep('editor');
    navigate('/generating');
  };

  const handleBack = () => {
    setStep('outline');
    navigate('/outline');
  };

  if (!user || outline.length === 0) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-full blur-3xl opacity-50" />
        <div className="absolute top-1/2 -left-40 w-80 h-80 bg-gradient-to-tr from-secondary/15 to-primary/15 rounded-full blur-3xl opacity-40" />
        <div className="absolute -bottom-20 right-1/4 w-64 h-64 bg-gradient-to-t from-primary/10 to-secondary/10 rounded-full blur-2xl opacity-30" />
      </div>

      {/* Header */}
      <AppHeader />

      {/* Main Content */}
      <main className="relative container mx-auto px-4 py-6 sm:py-12 max-w-5xl">
        {/* Step indicator */}
        <StepIndicator steps={wizardSteps} currentStep={2} />

        {/* Title */}
        <div className="text-center mb-6 sm:mb-10">
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground mb-2">
            Choose Your Template
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Select a visual style for your presentation
          </p>
        </div>

        {/* Template Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 mb-6 sm:mb-10">
          {slideTemplates.map((template) => (
            <button
              key={template.id}
              onClick={() => setSelectedTemplate(template.id)}
              className={cn(
                "relative group rounded-xl sm:rounded-2xl overflow-hidden border-2 transition-all duration-500",
                selectedTemplate === template.id
                  ? "border-primary ring-2 sm:ring-4 ring-primary/30 scale-[1.02] shadow-xl shadow-primary/20"
                  : "border-border/50 hover:border-primary/50 hover:scale-[1.01] hover:shadow-lg"
              )}
            >
              {/* Preview */}
              <div
                className="aspect-video w-full relative overflow-hidden"
                style={{ background: template.preview }}
              >
                {/* Mini slide preview */}
                <div className="absolute inset-2 sm:inset-4 rounded-lg bg-black/20 backdrop-blur-sm flex flex-col items-center justify-center gap-1 sm:gap-2 p-2 sm:p-4">
                  <div
                    className="w-2/3 sm:w-3/4 h-2 sm:h-3 rounded"
                    style={{ backgroundColor: template.colors.primary }}
                  />
                  <div
                    className="w-1/2 h-1.5 sm:h-2 rounded opacity-60"
                    style={{ backgroundColor: template.colors.text }}
                  />
                  <div className="flex gap-0.5 sm:gap-1 mt-1 sm:mt-2">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full"
                        style={{ backgroundColor: template.colors.accent }}
                      />
                    ))}
                  </div>
                </div>

                {/* Hover overlay with gradient */}
                <div className={cn(
                  "absolute inset-0 transition-opacity duration-300",
                  selectedTemplate === template.id 
                    ? "opacity-100 bg-gradient-to-t from-primary/30 to-transparent" 
                    : "opacity-0 group-hover:opacity-100 bg-gradient-to-t from-black/20 to-transparent"
                )} />

                {/* Selected overlay */}
                {selectedTemplate === template.id && (
                  <div className="absolute inset-0 flex items-center justify-center animate-scale-in">
                    <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/30">
                      <Check className="w-4 h-4 sm:w-6 sm:h-6 text-primary-foreground" />
                    </div>
                  </div>
                )}
              </div>

              {/* Label */}
              <div className={cn(
                "p-2 sm:p-4 bg-card/80 backdrop-blur-sm transition-colors duration-300",
                selectedTemplate === template.id && "bg-primary/5"
              )}>
                <h3 className="font-semibold text-sm sm:text-base text-foreground truncate">{template.name}</h3>
                <p className="text-xs sm:text-sm text-muted-foreground truncate hidden sm:block">{template.description}</p>
              </div>

              {/* Color swatches */}
              <div className="absolute top-2 right-2 sm:top-3 sm:right-3 flex gap-0.5 sm:gap-1">
                {Object.values(template.colors).slice(0, 3).map((color, i) => (
                  <div
                    key={i}
                    className="w-3 h-3 sm:w-4 sm:h-4 rounded-full border border-white/30 shadow-sm"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </button>
          ))}
        </div>

        {/* Navigation */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-0 sm:items-center sm:justify-between">
          <Button variant="outline" onClick={handleBack} className="w-full sm:w-auto order-2 sm:order-1 border-border/50">
            <ArrowLeft className="w-4 h-4 mr-2" />
            <span>Back</span>
          </Button>
          <Button 
            size="lg" 
            onClick={handleGenerate} 
            className="w-full sm:w-auto gap-2 order-1 sm:order-2 bg-gradient-to-r from-primary to-secondary hover:opacity-90 shadow-lg shadow-primary/30 text-white"
          >
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>Generate</span>
          </Button>
        </div>
      </main>
    </div>
  );
};

export default Templates;