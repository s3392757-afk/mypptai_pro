import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Sparkles, Check, Crown, Zap, Rocket, ArrowLeft, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useSubscription, STRIPE_PRICES, PLAN_DETAILS } from '@/hooks/useSubscription';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { cn } from '@/lib/utils';

const Pricing = () => {
  const { user } = useAuth();
  const { subscription, checkoutLoading, createCheckout, openCustomerPortal } = useSubscription();
  const { settings } = useSiteSettings();

  const plans = [
    {
      key: 'free' as const,
      icon: Zap,
      popular: false,
    },
    {
      key: 'pro' as const,
      icon: Crown,
      popular: true,
      priceId: STRIPE_PRICES.pro,
    },
    {
      key: 'enterprise' as const,
      icon: Rocket,
      popular: false,
      priceId: STRIPE_PRICES.enterprise,
    },
  ];

  const handleUpgrade = async (priceId: string) => {
    await createCheckout(priceId);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="border-b border-border/30 bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg" style={{ background: 'var(--gradient-primary)' }}>
              <Sparkles className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-display font-bold gradient-text">{settings.app_name}</span>
          </Link>

          <div className="flex items-center gap-4">
            <Link to={user ? "/dashboard" : "/"}>
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                {user ? "Dashboard" : "Back"}
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
            Choose Your Plan
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Unlock the full power of AI-generated presentations. Upgrade anytime.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {plans.map((plan) => {
            const details = PLAN_DETAILS[plan.key];
            const isCurrentPlan = subscription.plan_type === plan.key;
            const PlanIcon = plan.icon;

            return (
              <div
                key={plan.key}
                className={cn(
                  "relative rounded-2xl border p-8 flex flex-col",
                  plan.popular
                    ? "border-primary bg-card shadow-lg shadow-primary/10"
                    : "border-border/50 bg-card/50",
                  isCurrentPlan && "ring-2 ring-primary"
                )}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-semibold text-primary-foreground" style={{ background: 'var(--gradient-primary)' }}>
                    Most Popular
                  </div>
                )}

                {isCurrentPlan && (
                  <div className="absolute -top-3 right-4 px-3 py-1 rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                    Current Plan
                  </div>
                )}

                <div className="flex items-center gap-3 mb-4">
                  <div className={cn(
                    "p-2 rounded-lg",
                    plan.popular ? "bg-primary/20" : "bg-muted/50"
                  )}>
                    <PlanIcon className={cn(
                      "w-5 h-5",
                      plan.popular ? "text-primary" : "text-muted-foreground"
                    )} />
                  </div>
                  <h3 className="font-display text-xl font-bold text-foreground">
                    {details.name}
                  </h3>
                </div>

                <div className="mb-6">
                  <span className="text-4xl font-display font-bold text-foreground">
                    ${details.price}
                  </span>
                  <span className="text-muted-foreground">/month</span>
                </div>

                <ul className="space-y-3 mb-8 flex-1">
                  {details.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>

                {isCurrentPlan ? (
                  subscription.subscribed ? (
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={openCustomerPortal}
                    >
                      Manage Subscription
                    </Button>
                  ) : (
                    <Button variant="outline" className="w-full" disabled>
                      Current Plan
                    </Button>
                  )
                ) : plan.priceId ? (
                  <Button
                    variant={plan.popular ? "gradient" : "outline"}
                    className="w-full"
                    onClick={() => handleUpgrade(plan.priceId!)}
                    disabled={checkoutLoading || !user}
                  >
                    {checkoutLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Processing...
                      </>
                    ) : !user ? (
                      "Sign in to Upgrade"
                    ) : (
                      `Upgrade to ${details.name}`
                    )}
                  </Button>
                ) : (
                  <Button variant="outline" className="w-full" disabled>
                    Free Forever
                  </Button>
                )}
              </div>
            );
          })}
        </div>

        {/* Additional Info */}
        <div className="text-center mt-16">
          <p className="text-sm text-muted-foreground">
            No credit card required for the free plan. Upgrade or cancel anytime.
          </p>
          {!user && (
            <Link to="/auth" className="text-primary hover:underline text-sm mt-2 inline-block">
              Sign in to get started →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default Pricing;
