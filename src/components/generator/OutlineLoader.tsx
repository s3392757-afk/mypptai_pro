import { useState, useEffect } from 'react';
import { Sparkles, Wand2, BookOpen, Layout, Lightbulb } from 'lucide-react';
import { cn } from '@/lib/utils';

const loadingMessages = [
  { text: "Analyzing your topic...", icon: BookOpen },
  { text: "Crafting the perfect structure...", icon: Layout },
  { text: "Generating key points...", icon: Lightbulb },
  { text: "Polishing your outline...", icon: Wand2 },
  { text: "Almost there...", icon: Sparkles },
];

interface OutlineLoaderProps {
  className?: string;
}

const OutlineLoader = ({ className }: OutlineLoaderProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [isTyping, setIsTyping] = useState(true);

  useEffect(() => {
    const message = loadingMessages[currentIndex].text;
    let charIndex = 0;
    setDisplayText('');
    setIsTyping(true);

    const typeInterval = setInterval(() => {
      if (charIndex < message.length) {
        setDisplayText(message.slice(0, charIndex + 1));
        charIndex++;
      } else {
        clearInterval(typeInterval);
        setIsTyping(false);
        
        // Wait and move to next message
        setTimeout(() => {
          setCurrentIndex((prev) => (prev + 1) % loadingMessages.length);
        }, 1500);
      }
    }, 50);

    return () => clearInterval(typeInterval);
  }, [currentIndex]);

  const CurrentIcon = loadingMessages[currentIndex].icon;

  return (
    <div className={cn("fixed inset-0 z-50 flex items-center justify-center bg-background", className)}>
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <div className="relative flex flex-col items-center gap-8">
        {/* Animated icon container */}
        <div className="relative">
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-primary to-violet-500 flex items-center justify-center animate-bounce shadow-2xl shadow-primary/30">
            <CurrentIcon className="w-12 h-12 text-primary-foreground" />
          </div>
          
          {/* Orbiting dots */}
          <div className="absolute inset-0 animate-spin" style={{ animationDuration: '3s' }}>
            <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-cyan-400" />
          </div>
          <div className="absolute inset-0 animate-spin" style={{ animationDuration: '4s', animationDirection: 'reverse' }}>
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-violet-400" />
          </div>
          <div className="absolute inset-0 animate-spin" style={{ animationDuration: '5s' }}>
            <div className="absolute top-1/2 -right-2 -translate-y-1/2 w-2 h-2 rounded-full bg-pink-400" />
          </div>
        </div>

        {/* Typewriter text */}
        <div className="text-center">
          <h2 className="text-3xl font-display font-bold text-foreground mb-3 min-h-[2.5rem]">
            {displayText}
            {isTyping && (
              <span className="inline-block w-0.5 h-8 bg-primary ml-1 animate-pulse" />
            )}
          </h2>
          <p className="text-muted-foreground">
            Creating your presentation outline with AI
          </p>
        </div>

        {/* Progress indicator */}
        <div className="flex items-center gap-2 mt-4">
          {loadingMessages.map((_, index) => (
            <div
              key={index}
              className={cn(
                "h-2 rounded-full transition-all duration-500",
                index === currentIndex
                  ? "w-8 bg-primary"
                  : index < currentIndex
                  ? "w-2 bg-primary/50"
                  : "w-2 bg-muted"
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default OutlineLoader;
