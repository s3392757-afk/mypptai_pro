import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Check, Sparkles, Zap, Building2 } from "lucide-react";
import { useSiteSettings } from "@/hooks/useSiteSettings";

const Pricing = () => {
  const { settings, loading } = useSiteSettings();

  // Get free features from settings
  const freeFeatures = (settings as any).free_features || [
    "3 presentations per month",
    "Basic templates",
    "AI content generation",
    "Image search",
    "PDF export",
  ];

  const plans = [
    {
      name: "Free",
      price: "$0",
      period: "/month",
      description: "Perfect for trying out the app",
      icon: Sparkles,
      features: freeFeatures,
      cta: "Get Started",
      variant: "outline" as const,
      popular: false,
    },
    {
      name: "Pro",
      price: loading ? "$19" : `$${settings.pro_display_price}`,
      period: "/month",
      description: "For professionals and teams",
      icon: Zap,
      features: loading ? [
        "100 presentations per month",
        "Premium templates",
        "Advanced AI features",
        "Priority image search",
        "PDF & PowerPoint export",
        "Custom branding",
        "Priority support",
      ] : settings.pro_features,
      cta: "Get Pro",
      variant: "gradient" as const,
      popular: true,
    },
    {
      name: "Enterprise",
      price: loading ? "$49" : `$${settings.enterprise_display_price}`,
      period: "/month",
      description: "For large teams and organizations",
      icon: Building2,
      features: loading ? [
        "Unlimited presentations",
        "All Pro features",
        "Team collaboration",
        "Admin dashboard",
        "API access",
        "Custom integrations",
        "Dedicated support",
        "SLA guarantee",
      ] : settings.enterprise_features,
      cta: "Contact Sales",
      variant: "outline" as const,
      popular: false,
    },
  ];

  return (
    <section id="pricing" className="py-12 lg:py-16 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/10 to-background" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-radial from-primary/5 to-transparent rounded-full" />

      <div className="container mx-auto px-8 lg:px-12 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-primary/30 mb-6">
            <Zap className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-muted-foreground">Simple Pricing</span>
          </div>
          <h2 className="font-display text-3xl md:text-5xl font-bold mb-6">
            Choose Your{" "}
            <span className="gradient-text">Perfect Plan</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Start free and upgrade when you need more. No hidden fees, cancel anytime.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative glass rounded-3xl p-8 transition-all duration-300 hover:-translate-y-2 ${
                plan.popular 
                  ? "border-2 border-primary/50 glow" 
                  : "border border-border/50 hover:border-primary/30"
              }`}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <div className="gradient-primary text-white px-4 py-1 rounded-full text-sm font-semibold">
                    Most Popular
                  </div>
                </div>
              )}

              {/* Plan Icon */}
              <div className={`inline-flex p-3 rounded-xl ${plan.popular ? 'gradient-primary' : 'bg-muted'} mb-6`}>
                <plan.icon className={`w-6 h-6 ${plan.popular ? 'text-white' : 'text-foreground'}`} />
              </div>

              {/* Plan Name & Price */}
              <h3 className="font-display text-2xl font-bold mb-2">{plan.name}</h3>
              <div className="flex items-baseline gap-1 mb-2">
                <span className="font-display text-4xl font-bold gradient-text">{plan.price}</span>
                <span className="text-muted-foreground">{plan.period}</span>
              </div>
              <p className="text-muted-foreground mb-6">{plan.description}</p>

              {/* Features */}
              <ul className="space-y-3 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3">
                    <div className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center">
                      <Check className="w-3 h-3 text-primary" />
                    </div>
                    <span className="text-sm text-muted-foreground">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA Button */}
              <Link to="/pricing">
                <Button variant={plan.variant} size="lg" className="w-full">
                  {plan.cta}
                </Button>
              </Link>
            </div>
          ))}
        </div>

        {/* Footer Note */}
        <div className="text-center mt-12">
          <p className="text-muted-foreground">
            ✨ No credit card required for free plan
          </p>
        </div>
      </div>
    </section>
  );
};

export default Pricing;
