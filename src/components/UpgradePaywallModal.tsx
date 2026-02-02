import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Check, Crown, Zap, Rocket, Loader2, X } from "lucide-react";
import { useSubscription, STRIPE_PRICES, PLAN_DETAILS } from "@/hooks/useSubscription";
import { useQuota } from "@/hooks/useQuota";
import { cn } from "@/lib/utils";

interface UpgradePaywallModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onClose?: () => void;
}

const UpgradePaywallModal = ({ open, onOpenChange, onClose }: UpgradePaywallModalProps) => {
  const navigate = useNavigate();
  const { quota } = useQuota();
  const { subscription, checkoutLoading, createCheckout } = useSubscription();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const plans = [
    {
      key: "pro" as const,
      icon: Crown,
      priceId: STRIPE_PRICES.pro,
      recommended: true,
    },
    {
      key: "enterprise" as const,
      icon: Rocket,
      priceId: STRIPE_PRICES.enterprise,
      recommended: false,
    },
  ];

  const handleUpgrade = async (priceId: string) => {
    setSelectedPlan(priceId);
    await createCheckout(priceId);
    setSelectedPlan(null);
  };

  const handleClose = () => {
    onOpenChange(false);
    if (onClose) {
      onClose();
    }
  };

  const handleGoToDashboard = () => {
    onOpenChange(false);
    navigate("/dashboard");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="text-center pb-4">
          <div className="mx-auto w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center mb-4">
            <Zap className="w-8 h-8 text-primary" />
          </div>
          <DialogTitle className="text-2xl font-display font-bold">
            You've Reached Your Limit
          </DialogTitle>
          <DialogDescription className="text-base">
            You've used all {quota.credits_limit} presentations on your {PLAN_DETAILS[quota.plan_type].name} plan this month.
            Upgrade to continue creating amazing presentations!
          </DialogDescription>
        </DialogHeader>

        {/* Current usage indicator */}
        <div className="flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-destructive/10 border border-destructive/20 mb-6">
          <div className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
          <span className="text-sm font-medium text-destructive">
            {quota.credits_used} / {quota.credits_limit} presentations used
          </span>
        </div>

        {/* Plan comparison */}
        <div className="grid sm:grid-cols-2 gap-4 mb-6">
          {plans.map((plan) => {
            const details = PLAN_DETAILS[plan.key];
            const PlanIcon = plan.icon;
            const isLoading = checkoutLoading && selectedPlan === plan.priceId;

            return (
              <div
                key={plan.key}
                className={cn(
                  "relative rounded-xl border p-5 transition-all",
                  plan.recommended
                    ? "border-primary bg-primary/5 shadow-lg shadow-primary/10"
                    : "border-border bg-card hover:border-primary/50"
                )}
              >
                {plan.recommended && (
                  <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-gradient-to-r from-primary to-secondary text-[10px] font-semibold text-primary-foreground uppercase tracking-wide">
                    Recommended
                  </div>
                )}

                <div className="flex items-center gap-2 mb-3">
                  <div
                    className={cn(
                      "p-1.5 rounded-lg",
                      plan.recommended ? "bg-primary/20" : "bg-muted"
                    )}
                  >
                    <PlanIcon
                      className={cn(
                        "w-4 h-4",
                        plan.recommended ? "text-primary" : "text-muted-foreground"
                      )}
                    />
                  </div>
                  <h3 className="font-display text-lg font-bold text-foreground">
                    {details.name}
                  </h3>
                </div>

                <div className="mb-4">
                  <span className="text-3xl font-display font-bold text-foreground">
                    ${details.price}
                  </span>
                  <span className="text-muted-foreground text-sm">/month</span>
                </div>

                <ul className="space-y-2 mb-5">
                  {details.features.slice(0, 4).map((feature, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-xs text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  variant={plan.recommended ? "gradient" : "outline"}
                  className="w-full"
                  onClick={() => handleUpgrade(plan.priceId)}
                  disabled={checkoutLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Processing...
                    </>
                  ) : (
                    `Upgrade to ${details.name}`
                  )}
                </Button>
              </div>
            );
          })}
        </div>

        {/* Footer actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-border">
          <p className="text-xs text-muted-foreground text-center sm:text-left">
            7-day money-back guarantee. Cancel anytime.
          </p>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={handleGoToDashboard}>
              Back to Dashboard
            </Button>
            <Button
              variant="link"
              size="sm"
              onClick={() => {
                onOpenChange(false);
                navigate("/pricing");
              }}
            >
              View all plans
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default UpgradePaywallModal;
