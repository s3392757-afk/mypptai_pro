import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Zap, Shield, Clock, Star, Users, CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { useAuthModal } from "@/contexts/AuthModalContext";
import { useAuth } from "@/hooks/useAuth";

const CTA = () => {
  const { settings, loading } = useSiteSettings();
  const { user } = useAuth();
  const { openAuthModal } = useAuthModal();

  const handleGetStarted = () => {
    if (!user) {
      openAuthModal({});
    }
  };

  const stats = [
    { icon: Users, value: "10,000+", label: "Active Users" },
    { icon: Star, value: "4.9/5", label: "User Rating" },
    { icon: Clock, value: "2 min", label: "Avg. Creation Time" },
  ];

  const benefits = [
    "No credit card required",
    "Unlimited free slides",
    "Cancel anytime",
  ];

  return (
    <section className="py-16 lg:py-20 relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-secondary/5" />
      
      {/* Floating gradient orbs */}
      <div className="absolute top-0 left-1/4 w-72 h-72 bg-primary/15 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-secondary/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-full blur-3xl" />

      <div className="container mx-auto px-6 lg:px-12 relative z-10">
        <div className="max-w-5xl mx-auto">
          {/* Main CTA Card */}
          <div className="relative rounded-3xl p-8 md:p-12 lg:p-16 text-center overflow-hidden">
            {/* Glass background */}
            <div className="absolute inset-0 bg-gradient-to-br from-card/80 via-card/60 to-card/80 backdrop-blur-xl border border-border/50 rounded-3xl" />
            
            {/* Shimmer effect */}
            <div className="absolute inset-0 -translate-x-full animate-[shimmer_4s_infinite] bg-gradient-to-r from-transparent via-white/5 to-transparent rounded-3xl pointer-events-none" />
            
            {/* Decorative corner elements */}
            <div className="absolute top-0 left-0 w-24 h-24 bg-gradient-to-br from-primary/20 to-transparent rounded-tl-3xl" />
            <div className="absolute bottom-0 right-0 w-24 h-24 bg-gradient-to-tl from-secondary/20 to-transparent rounded-br-3xl" />

            <div className="relative z-10">
              {/* Floating badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20 mb-6 animate-fade-in">
                <Zap className="w-4 h-4 text-primary animate-pulse" />
                <span className="text-sm font-semibold text-foreground">Start creating in seconds</span>
                <Sparkles className="w-4 h-4 text-secondary animate-pulse" />
              </div>

              {/* Headline */}
              <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold mb-4 leading-tight">
                {loading ? (
                  <>
                    Ready to Create{" "}
                    <span className="gradient-text">Amazing Presentations?</span>
                  </>
                ) : (
                  <span dangerouslySetInnerHTML={{ 
                    __html: settings.cta_headline.replace(
                      /(Amazing Presentations\?|your first presentation|presentations)/gi, 
                      '<span class="gradient-text">$1</span>'
                    ) 
                  }} />
                )}
              </h2>
              
              <p className="text-base md:text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
                {loading 
                  ? 'Join thousands of professionals who save hours every week with AI-powered presentation creation.'
                  : settings.cta_subheadline
                }
              </p>

              {/* Stats row */}
              <div className="flex flex-wrap items-center justify-center gap-6 md:gap-10 mb-8">
                {stats.map((stat, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <stat.icon className="w-4 h-4 text-primary" />
                    </div>
                    <div className="text-left">
                      <p className="text-lg font-bold text-foreground">{stat.value}</p>
                      <p className="text-xs text-muted-foreground">{stat.label}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* CTA Button */}
              <div className="mb-6">
                {user ? (
                  <Link to="/create">
                    <Button 
                      size="lg" 
                      className="relative overflow-hidden bg-gradient-to-r from-primary to-secondary text-white border-0 hover:opacity-95 hover:scale-[1.02] shadow-xl hover:shadow-2xl hover:shadow-primary/30 font-bold text-base px-8 py-6 rounded-xl group transition-all duration-300"
                    >
                      <div className="absolute inset-0 -translate-x-full animate-[shimmer_2.5s_infinite] bg-gradient-to-r from-transparent via-white/25 to-transparent" />
                      <span className="flex items-center gap-2 relative z-10">
                        <Sparkles className="w-5 h-5 group-hover:animate-pulse" />
                        Create Your Presentation
                        <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                      </span>
                    </Button>
                  </Link>
                ) : (
                  <Button 
                    onClick={handleGetStarted}
                    size="lg" 
                    className="relative overflow-hidden bg-gradient-to-r from-primary to-secondary text-white border-0 hover:opacity-95 hover:scale-[1.02] shadow-xl hover:shadow-2xl hover:shadow-primary/30 font-bold text-base px-8 py-6 rounded-xl group transition-all duration-300"
                  >
                    <div className="absolute inset-0 -translate-x-full animate-[shimmer_2.5s_infinite] bg-gradient-to-r from-transparent via-white/25 to-transparent" />
                    <span className="flex items-center gap-2 relative z-10">
                      <Sparkles className="w-5 h-5 group-hover:animate-pulse" />
                      Get Started Free
                      <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Button>
                )}
              </div>

              {/* Benefits */}
              <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <CheckCircle className="w-4 h-4 text-primary" />
                    <span className="font-medium">{benefit}</span>
                  </div>
                ))}
              </div>

              {/* Trust indicator */}
              <div className="mt-8 pt-6 border-t border-border/30">
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <Shield className="w-4 h-4 text-primary" />
                  <span className="font-medium">Trusted by 10,000+ professionals worldwide</span>
                  <div className="flex items-center gap-0.5 ml-2">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTA;
