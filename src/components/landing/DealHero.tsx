import { Sparkles, Check, Clock, Shield, Zap, ArrowRight, Users, CreditCard, Star, Presentation, Layers, Palette, Wand2, Bot, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { useAuth } from '@/hooks/useAuth';
import { useSubscription, STRIPE_PRICES } from '@/hooks/useSubscription';
import { useAuthModal } from '@/contexts/AuthModalContext';
import CountdownTimer from './CountdownTimer';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';

const DEAL_COUPON_ID = 'ts6eDE7M';
const ORIGINAL_PRICE = 19;
const DISCOUNT_PERCENT = 50;

// Animated Slide Stack Component - Shows cycling slides
const AnimatedSlideStack = () => {
  const [activeSlide, setActiveSlide] = useState(0);
  const slides = [
    { icon: Presentation, label: 'Business', color: 'from-blue-500 to-cyan-500', desc: 'Professional reports & proposals' },
    { icon: Layers, label: 'Marketing', color: 'from-purple-500 to-pink-500', desc: 'Campaigns & brand stories' },
    { icon: Palette, label: 'Creative', color: 'from-orange-500 to-red-500', desc: 'Portfolios & showcases' },
    { icon: Wand2, label: 'Pitch Deck', color: 'from-green-500 to-emerald-500', desc: 'Investor-ready pitches' },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative w-full max-w-sm lg:max-w-md mx-auto">
      {/* Background glow effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-2xl blur-2xl animate-pulse scale-105" />
      
      {/* Floating decorative elements */}
      <div className="absolute -top-4 -left-4 w-8 h-8 lg:w-10 lg:h-10 rounded-full bg-gradient-to-br from-primary/40 to-secondary/40 animate-float" style={{ animationDelay: '0s' }} />
      <div className="absolute -top-2 right-8 w-6 h-6 lg:w-8 lg:h-8 rounded-lg bg-gradient-to-br from-secondary/40 to-primary/40 animate-float" style={{ animationDelay: '0.5s' }} />
      <div className="absolute -bottom-3 -right-3 w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-gradient-to-br from-primary/30 to-secondary/30 animate-float" style={{ animationDelay: '1s' }} />
      
      {/* Slide cards stack */}
      <div className="relative h-48 sm:h-56 lg:h-64 flex items-center justify-center py-4">
        {slides.map((slide, index) => {
          const isActive = index === activeSlide;
          const isPrev = index === (activeSlide - 1 + slides.length) % slides.length;
          const isNext = index === (activeSlide + 1) % slides.length;
          const Icon = slide.icon;
          
          return (
            <div
              key={index}
              className={`absolute w-52 h-36 sm:w-64 sm:h-44 lg:w-72 lg:h-48 rounded-xl border-2 shadow-xl transition-all duration-700 ease-out cursor-pointer ${
                isActive 
                  ? 'z-30 scale-100 opacity-100 translate-x-0 rotate-0' 
                  : isPrev 
                    ? 'z-20 scale-[0.85] opacity-50 -translate-x-14 sm:-translate-x-20 lg:-translate-x-24 -rotate-6' 
                    : isNext 
                      ? 'z-20 scale-[0.85] opacity-50 translate-x-14 sm:translate-x-20 lg:translate-x-24 rotate-6'
                      : 'z-10 scale-75 opacity-0'
              }`}
              style={{
                background: isActive 
                  ? `linear-gradient(135deg, hsl(var(--card)), hsl(var(--background)))` 
                  : 'hsl(var(--muted) / 0.8)',
                borderColor: isActive ? 'hsl(var(--primary) / 0.4)' : 'hsl(var(--border) / 0.5)',
              }}
              onClick={() => setActiveSlide(index)}
            >
              {/* Shimmer effect on active card */}
              {isActive && (
                <div className="absolute inset-0 -translate-x-full animate-[shimmer_3s_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent rounded-xl pointer-events-none" />
              )}
              
              {/* Slide content */}
              <div className="p-4 sm:p-5 h-full flex flex-col relative z-10">
                <div className="flex items-center gap-2 mb-3">
                  <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-gradient-to-br ${slide.color} flex items-center justify-center shadow-md`}>
                    <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  </div>
                  <div>
                    <span className="text-sm sm:text-base font-bold text-foreground block">{slide.label}</span>
                  </div>
                </div>
                
                {/* Placeholder content lines */}
                <div className="space-y-2 flex-1">
                  <div className={`h-2.5 w-full rounded-full bg-gradient-to-r ${slide.color} opacity-40`} />
                  <div className={`h-2.5 w-4/5 rounded-full bg-gradient-to-r ${slide.color} opacity-25`} />
                  <div className={`h-2.5 w-3/5 rounded-full bg-gradient-to-r ${slide.color} opacity-15`} />
                </div>
                
                {/* Mini chart */}
                <div className="flex items-end gap-1.5 h-8 sm:h-10 mt-2">
                  {[35, 55, 75, 100, 65].map((height, i) => (
                    <div 
                      key={i}
                      className={`flex-1 bg-gradient-to-t ${slide.color} rounded-t opacity-60 transition-all duration-500`}
                      style={{ height: isActive ? `${height}%` : '30%' }}
                    />
                  ))}
                </div>
              </div>
              
              {/* Active card glow border */}
              {isActive && (
                <div className={`absolute inset-0 rounded-xl bg-gradient-to-r ${slide.color} opacity-10 animate-pulse pointer-events-none`} />
              )}
            </div>
          );
        })}
      </div>
      
      {/* Slide indicators */}
      <div className="flex justify-center gap-2 mt-4">
        {slides.map((slide, index) => (
          <button
            key={index}
            onClick={() => setActiveSlide(index)}
            className={`h-2.5 rounded-full transition-all duration-500 ${
              index === activeSlide 
                ? 'bg-primary w-7' 
                : 'bg-muted-foreground/30 w-2.5 hover:bg-muted-foreground/50'
            }`}
            aria-label={`View ${slide.label} template`}
          />
        ))}
      </div>
      
      {/* Label */}
      <p className="text-center text-sm text-muted-foreground mt-3 font-medium">
        <Sparkles className="w-4 h-4 inline mr-1.5 text-primary animate-pulse" />
        50+ template styles
      </p>
    </div>
  );
};

// Floating element component
const FloatingElement = ({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) => (
  <div 
    className={`absolute animate-float ${className}`}
    style={{ animationDelay: `${delay}s` }}
  >
    {children}
  </div>
);

// Slide Preview Mockup Component
const SlidePreviewMockup = () => (
  <div className="relative w-full max-w-md mx-auto lg:mx-0">
    {/* Floating decorative elements */}
    <FloatingElement className="-top-6 -left-6" delay={0}>
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/40 to-secondary/40 backdrop-blur-sm flex items-center justify-center shadow-lg">
        <Sparkles className="w-5 h-5 text-primary" />
      </div>
    </FloatingElement>
    
    <FloatingElement className="-top-4 right-12" delay={0.5}>
      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-secondary/40 to-primary/40 backdrop-blur-sm flex items-center justify-center shadow-lg">
        <Star className="w-4 h-4 text-secondary" />
      </div>
    </FloatingElement>
    
    <FloatingElement className="bottom-20 -right-8" delay={1}>
      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/30 to-secondary/30 backdrop-blur-sm flex items-center justify-center shadow-lg">
        <Zap className="w-6 h-6 text-primary" />
      </div>
    </FloatingElement>
    
    {/* Main slide with floating animation */}
    <div className="relative bg-gradient-to-br from-primary/10 via-background to-secondary/10 rounded-2xl border border-border/50 shadow-2xl overflow-hidden animate-float" style={{ animationDuration: '4s' }}>
      {/* Shimmer overlay */}
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_3s_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none" />
      
      {/* Slide header */}
      <div className="p-4 border-b border-border/30">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-3 h-3 rounded-full bg-red-400 animate-pulse" style={{ animationDelay: '0s' }} />
          <div className="w-3 h-3 rounded-full bg-yellow-400 animate-pulse" style={{ animationDelay: '0.2s' }} />
          <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse" style={{ animationDelay: '0.4s' }} />
        </div>
        <div className="h-4 w-32 bg-gradient-to-r from-primary/30 to-secondary/30 rounded animate-pulse" />
      </div>
      
      {/* Slide content with staggered animations */}
      <div className="p-6 space-y-4">
        <div className="h-8 w-3/4 bg-gradient-to-r from-primary/20 to-transparent rounded-lg animate-pulse" />
        <div className="space-y-2">
          <div className="h-3 w-full bg-muted/50 rounded animate-[shimmer_2s_infinite]" style={{ animationDelay: '0.1s' }} />
          <div className="h-3 w-5/6 bg-muted/40 rounded animate-[shimmer_2s_infinite]" style={{ animationDelay: '0.2s' }} />
          <div className="h-3 w-4/6 bg-muted/30 rounded animate-[shimmer_2s_infinite]" style={{ animationDelay: '0.3s' }} />
        </div>
        
        {/* Animated chart */}
        <div className="flex items-end gap-2 h-24 mt-4">
          {[40, 60, 80, 100, 70].map((height, i) => (
            <div 
              key={i}
              className="flex-1 bg-gradient-to-t from-primary/60 to-primary/20 rounded-t-lg transition-all duration-1000"
              style={{ 
                height: `${height}%`,
                animationDelay: `${i * 0.1}s`,
                animation: 'bar-grow 2s ease-out infinite alternate',
              }}
            />
          ))}
        </div>
      </div>
    </div>
    
    {/* Floating badge - AI Generated */}
    <div className="absolute -top-3 -right-3 px-3 py-1.5 bg-gradient-to-r from-primary to-secondary text-white text-xs font-bold rounded-full shadow-lg animate-bounce-slow">
      <span className="flex items-center gap-1">
        <Sparkles className="w-3 h-3" />
        AI Generated
      </span>
    </div>
    
    {/* Stacked slides behind with subtle animation */}
    <div className="absolute -bottom-4 -left-4 w-full h-full bg-muted/30 rounded-2xl border border-border/30 -z-10 rotate-[-3deg] animate-pulse" style={{ animationDuration: '3s' }} />
    <div className="absolute -bottom-8 -left-8 w-full h-full bg-muted/20 rounded-2xl border border-border/20 -z-20 rotate-[-6deg] animate-pulse" style={{ animationDuration: '4s' }} />
  </div>
);

// Feature highlights for right side
const FeatureHighlight = ({ icon: Icon, title, description }: { icon: any; title: string; description: string }) => (
  <div className="flex items-start gap-3 p-3 rounded-xl bg-muted/30 border border-border/30 hover:bg-muted/50 transition-colors">
    <div className="p-2 rounded-lg bg-primary/10">
      <Icon className="w-5 h-5 text-primary" />
    </div>
    <div>
      <h4 className="font-semibold text-foreground text-sm">{title}</h4>
      <p className="text-xs text-muted-foreground">{description}</p>
    </div>
  </div>
);

const DealHero = () => {
  const { settings } = useSiteSettings();
  const { user } = useAuth();
  const { createCheckout, checkoutLoading } = useSubscription();
  const { openAuthModal } = useAuthModal();

  const discountedPrice = (ORIGINAL_PRICE * (100 - DISCOUNT_PERCENT) / 100).toFixed(2);
  const savings = (ORIGINAL_PRICE - parseFloat(discountedPrice)).toFixed(2);

  const handleClaimDeal = () => {
    if (!user) {
      openAuthModal({ isDealMode: true });
    } else {
      createCheckout(STRIPE_PRICES.pro, DEAL_COUPON_ID);
    }
  };

  const benefits = [
    'Unlimited slides',
    'Premium templates',
    'HD exports',
    'Priority support'
  ];

  return (
    <section className="relative min-h-[calc(100vh-140px)] lg:min-h-[calc(100vh-120px)] flex items-center overflow-hidden bg-gradient-to-b from-background via-background to-muted/30 py-4 lg:py-6">
      {/* Decorative background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 w-48 h-48 sm:w-64 sm:h-64 bg-primary/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-10 right-10 w-40 h-40 sm:w-56 sm:h-56 bg-secondary/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Two-column layout */}
        <div className="grid lg:grid-cols-2 gap-4 lg:gap-10 items-center">
          
          {/* Left Column - Content */}
          <div className="text-center lg:text-left">
            {/* Social proof counter */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 mb-2 sm:mb-3 animate-fade-in">
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
                <Users className="w-3 h-3 text-orange-500" />
              </div>
              <span className="text-xs font-semibold text-orange-600 dark:text-orange-400">
                🔥 <span className="font-bold">847 users</span> grabbed this deal today
              </span>
            </div>

            {/* Main discount badge */}
            <div className="mb-2 sm:mb-3">
              <div className="relative inline-flex items-center justify-center px-4 py-1.5 sm:px-5 sm:py-2 rounded-lg bg-gradient-to-r from-primary to-secondary text-white mb-2 overflow-hidden animate-scale-in">
                <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                <span className="text-xl sm:text-2xl md:text-3xl font-bold font-display tracking-tight relative z-10">
                  {DISCOUNT_PERCENT}% OFF
                </span>
                <Sparkles className="w-3 h-3 sm:w-4 sm:h-4 ml-1.5 animate-pulse relative z-10" />
              </div>
              
              <h1 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold font-display text-foreground leading-tight mb-1">
                Create Stunning AI Slides
                <span className="gradient-text block sm:inline"> in Seconds</span>
              </h1>
              
              <p className="text-muted-foreground text-xs sm:text-sm max-w-lg mx-auto lg:mx-0">
                Transform any idea into professional presentations instantly with AI
              </p>
            </div>

            {/* Price comparison */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-1.5 sm:gap-2 mb-2 sm:mb-3 p-2 sm:p-2.5 rounded-lg bg-muted/50 border border-border/50 max-w-sm mx-auto lg:mx-0">
              <div className="flex items-center gap-1.5">
                <span className="text-base sm:text-lg text-muted-foreground line-through">${ORIGINAL_PRICE}/mo</span>
                <ArrowRight className="w-3 h-3 text-muted-foreground hidden sm:block" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl sm:text-2xl font-bold text-primary">${discountedPrice}</span>
                <span className="text-muted-foreground text-xs">/mo</span>
                <span className="px-1.5 py-0.5 bg-green-500/15 text-green-600 dark:text-green-400 text-xs font-bold rounded-full">
                  Save ${savings}!
                </span>
              </div>
            </div>

            {/* Benefits - inline */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-3 gap-y-1 mb-2 sm:mb-3 max-w-md mx-auto lg:mx-0">
              {benefits.map((benefit, index) => (
                <div 
                  key={index} 
                  className="flex items-center gap-1 animate-fade-in"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <Check className="w-3 h-3 text-primary" />
                  <span className="text-xs text-foreground font-medium">{benefit}</span>
                </div>
              ))}
            </div>

            {/* CTA Button + Secondary CTA */}
            <div className="flex flex-col items-center justify-center lg:justify-start lg:items-start gap-3 mb-3">
              <Button
                onClick={handleClaimDeal}
                disabled={checkoutLoading}
                size="default"
                className="relative overflow-hidden bg-gradient-to-r from-primary to-secondary text-white border-0 hover:opacity-95 hover:scale-[1.02] shadow-lg hover:shadow-xl hover:shadow-primary/30 font-bold text-sm sm:text-base px-6 sm:px-8 py-4 sm:py-5 rounded-xl group transition-all duration-300 w-full sm:w-auto"
              >
                <div className="absolute inset-0 -translate-x-full animate-[shimmer_2.5s_infinite] bg-gradient-to-r from-transparent via-white/25 to-transparent" />
                
                {checkoutLoading ? (
                  <span className="flex items-center justify-center gap-2 relative z-10">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Processing...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2 relative z-10">
                    <Zap className="w-4 h-4 group-hover:animate-pulse" />
                    Claim Your {DISCOUNT_PERCENT}% Discount
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </span>
                )}
              </Button>
              
              <Link 
                to="/create" 
                className="text-sm text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-1.5 group font-medium"
              >
                Or start free trial
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            {/* Trust badges inline with countdown */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 text-xs text-muted-foreground">
              <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-muted/50 border border-border/50">
                <Shield className="w-3 h-3 text-primary" />
                <span className="font-medium">Secure</span>
              </div>
              <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-muted/50 border border-border/50">
                <Check className="w-3 h-3 text-primary" />
                <span className="font-medium">Cancel anytime</span>
              </div>
              <div className="flex items-center gap-0.5 px-2 py-1 rounded-full bg-muted/50 border border-border/50">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                ))}
                <span className="ml-1 font-medium">10k+ users</span>
              </div>
              {settings.announcement_countdown_end && (
                <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-destructive/10 border border-destructive/30">
                  <div className="w-1.5 h-1.5 rounded-full bg-destructive animate-pulse" />
                  <span className="font-medium text-destructive">Ends:</span>
                  <CountdownTimer className="text-xs font-bold" />
                </div>
              )}
            </div>

          </div>

          {/* Right Column - Visual Content */}
          <div className="hidden md:flex flex-col items-center justify-center">
            {/* Animated Slide Stack */}
            <AnimatedSlideStack />
          </div>
          
        </div>
      </div>
    </section>
  );
};

export default DealHero;
