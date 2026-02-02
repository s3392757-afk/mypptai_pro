import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface Step {
  id: string;
  label: string;
}

interface StepIndicatorProps {
  steps: Step[];
  currentStep: number; // 0-indexed
}

const StepIndicator = ({ steps, currentStep }: StepIndicatorProps) => {
  return (
    <>
      {/* Mobile: Compact badge with gradient */}
      <div className="flex md:hidden items-center justify-center mb-6">
        <div className="relative px-5 py-2.5 rounded-full bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20 shadow-lg shadow-primary/5">
          <div className="absolute inset-0 rounded-full bg-gradient-to-r from-primary/5 to-secondary/5 blur-sm" />
          <span className="relative text-sm font-semibold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Step {currentStep + 1} of {steps.length}: {steps[currentStep]?.label}
          </span>
        </div>
      </div>

      {/* Desktop: Full horizontal stepper with gradient progress */}
      <div className="hidden md:flex items-center justify-center gap-1 mb-10">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center gap-1">
            <div className="flex items-center gap-3">
              {/* Step Circle */}
              <div
                className={cn(
                  "relative w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-500",
                  index < currentStep
                    ? "bg-gradient-to-br from-primary to-secondary text-primary-foreground shadow-lg shadow-primary/30"
                    : index === currentStep
                    ? "bg-gradient-to-br from-primary to-secondary text-primary-foreground shadow-lg shadow-primary/40 scale-110 ring-4 ring-primary/20"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {/* Pulse animation for current step */}
                {index === currentStep && (
                  <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary to-secondary animate-ping opacity-20" />
                )}
                {index < currentStep ? (
                  <Check className="w-5 h-5" />
                ) : (
                  <span className="relative z-10">{index + 1}</span>
                )}
              </div>
              
              {/* Step Label */}
              <span
                className={cn(
                  "text-sm font-medium transition-colors duration-300",
                  index === currentStep
                    ? "text-foreground font-semibold"
                    : index < currentStep
                    ? "text-primary"
                    : "text-muted-foreground"
                )}
              >
                {step.label}
              </span>
            </div>
            
            {/* Connector Line */}
            {index < steps.length - 1 && (
              <div className="relative w-16 h-1 mx-2 rounded-full bg-muted overflow-hidden">
                {/* Progress fill */}
                <div 
                  className={cn(
                    "absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-primary to-secondary transition-all duration-500",
                    index < currentStep ? "w-full" : "w-0"
                  )}
                />
                {/* Animated shimmer for active connector */}
                {index === currentStep - 1 && (
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
};

export default StepIndicator;