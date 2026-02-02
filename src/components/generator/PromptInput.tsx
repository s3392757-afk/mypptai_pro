import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Sparkles, Lightbulb, Loader2 } from "lucide-react";

interface PromptInputProps {
  prompt: string;
  setPrompt: (prompt: string) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  disabled?: boolean;
}

const examplePrompts = [
  "A startup pitch for an AI-powered fitness app",
  "Quarterly business review for Q4 2024",
  "Introduction to machine learning for beginners",
  "Product launch presentation for a new SaaS tool",
];

const PromptInput = ({ prompt, setPrompt, onGenerate, isGenerating, disabled }: PromptInputProps) => {
  const isDisabled = isGenerating || disabled;
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Sparkles className="w-5 h-5 text-primary" />
        <h2 className="font-display font-semibold text-foreground">Describe Your Presentation</h2>
      </div>
      
      <Textarea
        placeholder="E.g., Create a pitch deck for a sustainable fashion startup targeting Gen Z consumers..."
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        className="min-h-[120px] bg-muted/50 border-border/50 focus:border-primary/50 resize-none"
        disabled={isDisabled}
      />
      
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{prompt.length} characters</span>
        <span>Be specific for better results</span>
      </div>

      <Button 
        onClick={onGenerate} 
        disabled={isDisabled || !prompt.trim()}
        variant="gradient"
        className="w-full"
        size="lg"
      >
        {isGenerating ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Generating...
          </>
        ) : disabled ? (
          <>
            <Sparkles className="w-5 h-5" />
            Credit Limit Reached
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5" />
            Generate Presentation
          </>
        )}
      </Button>

      <div className="pt-4 border-t border-border/30">
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
          <Lightbulb className="w-4 h-4" />
          <span>Try an example:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {examplePrompts.map((example, i) => (
            <button
              key={i}
              onClick={() => setPrompt(example)}
              disabled={isDisabled}
              className="text-xs px-3 py-1.5 rounded-full bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors border border-border/30 disabled:opacity-50"
            >
              {example.length > 35 ? example.substring(0, 35) + '...' : example}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PromptInput;
