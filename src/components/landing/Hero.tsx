import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Play, Sparkles, Zap, Wand2 } from "lucide-react";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import DealHero from "./DealHero";
import HeroSkeleton from "./HeroSkeleton";

const Hero = () => {
  const { settings, loading } = useSiteSettings();

  // Show skeleton only when loading AND no cached settings
  if (loading) {
    return <HeroSkeleton />;
  }

  // If announcement is enabled, show Deal Hero
  if (settings.announcement_enabled) {
    return <DealHero />;
  }

  const stats = settings.stats || { users: '10K+', slides: '500K+', rating: '4.9' };
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-8 lg:pt-16">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background to-muted/20" />
      
      {/* Animated gradient orbs - using theme colors via CSS variables */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse-slow" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-3xl animate-pulse-slow" style={{
        animationDelay: "2s"
      }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-radial from-primary/10 to-transparent rounded-full" />
      
      {/* Grid pattern */}
      <div className="absolute inset-0 opacity-[0.02]" style={{
        backgroundImage: `linear-gradient(hsl(var(--foreground)) 1px, transparent 1px), 
                           linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)`,
        backgroundSize: "60px 60px"
      }} />

      <div className="container mx-auto px-8 lg:px-12 relative z-10">
        <div className="max-w-4xl text-center mx-auto mb-16">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-primary/30 mb-8 animate-fade-in">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-muted-foreground">
              {settings.hero_badge}
            </span>
          </div>

          {/* Main Heading - LCP element, no animation delay for faster paint */}
          <h1 className="font-display lg:text-7xl font-bold leading-tight mb-6 md:text-5xl text-4xl">
            {settings.hero_headline.split(' ').map((word, index, arr) => {
              // Make the 2nd-3rd words gradient
              if (index >= 1 && index <= 2) {
                return <span key={index} className="gradient-text">{word} </span>;
              }
              return word + (index < arr.length - 1 ? ' ' : '');
            })}
          </h1>

          {/* Subheading */}
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-slide-up" style={{
            animationDelay: "0.2s"
          }}>
            {settings.hero_subheadline}
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 animate-slide-up" style={{
            animationDelay: "0.3s"
          }}>
            <Link to="/create">
              <Button variant="hero" size="xl" className="group">
                Start Creating Free
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
            <Button variant="glass" size="xl" className="group">
              <Play className="w-5 h-5" />
              Watch Demo
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 max-w-xl mx-auto animate-slide-up" style={{
            animationDelay: "0.4s"
          }}>
            <div className="text-center">
              <div className="font-display text-3xl md:text-4xl font-bold gradient-text mb-1">
                {stats.users}
              </div>
              <div className="text-sm text-muted-foreground">Active Users</div>
            </div>
            <div className="text-center">
              <div className="font-display text-3xl md:text-4xl font-bold gradient-text mb-1">
                {stats.slides}
              </div>
              <div className="text-sm text-muted-foreground">Slides Created</div>
            </div>
            <div className="text-center">
              <div className="font-display text-3xl md:text-4xl font-bold gradient-text mb-1">
                {stats.rating}★
              </div>
              <div className="text-sm text-muted-foreground">User Rating</div>
            </div>
          </div>
        </div>

        {/* Floating Elements with different animations */}
        <div className="absolute top-1/3 left-10 hidden lg:block animate-bounce-slow">
          <div className="glass p-4 rounded-2xl glow-sm animate-glow-pulse">
            <Zap className="w-8 h-8 text-primary" />
          </div>
        </div>
        <div className="absolute top-1/2 right-10 hidden lg:block animate-wiggle" style={{
          animationDelay: "0.5s"
        }}>
          <div className="glass p-4 rounded-2xl glow-sm">
            <Wand2 className="w-8 h-8 text-secondary animate-spin-slow" />
          </div>
        </div>
      </div>

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
};

export default Hero;
