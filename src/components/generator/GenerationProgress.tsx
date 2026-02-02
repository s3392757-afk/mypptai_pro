import { Progress } from "@/components/ui/progress";
import { Loader2 } from "lucide-react";

interface GenerationProgressProps {
  progress: number;
  step: string;
}

const GenerationProgress = ({ progress, step }: GenerationProgressProps) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-8">
      <div className="relative mb-8">
        <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse" />
        <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
          <Loader2 className="w-10 h-10 text-primary-foreground animate-spin" />
        </div>
      </div>

      <h3 className="font-display text-xl font-semibold text-foreground mb-2">
        Creating Your Presentation
      </h3>
      <p className="text-muted-foreground text-sm mb-6">{step}</p>

      <div className="w-full max-w-md">
        <Progress value={progress} className="h-2" />
        <p className="text-center text-sm text-muted-foreground mt-2">
          {Math.round(progress)}% complete
        </p>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-2 max-w-md">
        {[
          'Analyzing prompt',
          'Creating outline',
          'Generating content',
          'Adding visuals',
          'Finalizing',
        ].map((item, i) => {
          const itemProgress = (i + 1) * 20;
          const isComplete = progress >= itemProgress;
          const isCurrent = progress >= itemProgress - 20 && progress < itemProgress;
          
          return (
            <span
              key={item}
              className={`text-xs px-3 py-1 rounded-full transition-colors ${
                isComplete
                  ? 'bg-primary/20 text-primary'
                  : isCurrent
                  ? 'bg-muted text-foreground animate-pulse'
                  : 'bg-muted/50 text-muted-foreground'
              }`}
            >
              {item}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export default GenerationProgress;
