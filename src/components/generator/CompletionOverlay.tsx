import { Button } from "@/components/ui/button";
import { Sparkles, Play, Edit3, Check } from "lucide-react";

interface CompletionOverlayProps {
  slideCount: number;
  onContinueEditing: () => void;
  onPresent: () => void;
}

const CompletionOverlay = ({
  slideCount,
  onContinueEditing,
  onPresent,
}: CompletionOverlayProps) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm animate-fade-in">
      <div className="glass rounded-2xl p-8 border border-border/50 max-w-md w-full mx-4 text-center animate-scale-in">
        {/* Celebration Icon */}
        <div className="relative w-20 h-20 mx-auto mb-6">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-violet-400 rounded-full blur-xl opacity-50 animate-pulse" />
          <div className="relative w-full h-full bg-gradient-to-r from-cyan-400 to-violet-400 rounded-full flex items-center justify-center">
            <Check className="w-10 h-10 text-background" />
          </div>
        </div>

        {/* Title */}
        <h2 className="text-2xl font-bold mb-2 gradient-text">
          Presentation Ready!
        </h2>

        {/* Stats */}
        <p className="text-muted-foreground mb-6">
          Your presentation with{" "}
          <span className="text-foreground font-semibold">{slideCount} slides</span>{" "}
          has been generated and saved.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={onContinueEditing}
          >
            <Edit3 className="w-4 h-4 mr-2" />
            Continue Editing
          </Button>
          <Button
            variant="gradient"
            className="flex-1"
            onClick={onPresent}
          >
            <Play className="w-4 h-4 mr-2" />
            Present Now
          </Button>
        </div>

        {/* Subtle hint */}
        <p className="text-xs text-muted-foreground mt-4 flex items-center justify-center gap-1">
          <Sparkles className="w-3 h-3" />
          AI-powered presentation
        </p>
      </div>
    </div>
  );
};

export default CompletionOverlay;
