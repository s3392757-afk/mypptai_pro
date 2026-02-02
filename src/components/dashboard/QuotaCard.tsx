import { useQuota } from '@/hooks/useQuota';
import { useSubscription } from '@/hooks/useSubscription';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Zap, Crown, AlertTriangle, Sparkles, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';

const planConfig = {
  free: {
    label: 'Free Plan',
    icon: Zap,
    color: 'text-muted-foreground',
    bgColor: 'bg-muted/50',
  },
  pro: {
    label: 'Pro Plan',
    icon: Crown,
    color: 'text-primary',
    bgColor: 'bg-primary/10',
  },
  enterprise: {
    label: 'Enterprise',
    icon: Sparkles,
    color: 'text-secondary',
    bgColor: 'bg-secondary/10',
  },
};

export const QuotaCard = () => {
  const { quota, loading, usagePercentage, isNearLimit, isAtLimit } = useQuota();
  const { subscription, openCustomerPortal } = useSubscription();

  if (loading) {
    return (
      <div className="rounded-xl border border-border/50 bg-card p-6 animate-pulse">
        <div className="h-6 bg-muted/50 rounded w-1/3 mb-4" />
        <div className="h-4 bg-muted/50 rounded w-full mb-2" />
        <div className="h-3 bg-muted/50 rounded w-2/3" />
      </div>
    );
  }

  const plan = planConfig[quota.plan_type] || planConfig.free;
  const PlanIcon = plan.icon;

  return (
    <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
      {/* Header */}
      <div className="p-6 pb-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${plan.bgColor}`}>
              <PlanIcon className={`w-5 h-5 ${plan.color}`} />
            </div>
            <div>
              <h3 className="font-display font-semibold text-foreground">
                {plan.label}
              </h3>
              <p className="text-sm text-muted-foreground">
                Monthly presentation credits
              </p>
            </div>
          </div>

          {quota.plan_type === 'free' ? (
            <Link to="/pricing">
              <Button variant="gradient" size="sm">
                Upgrade
              </Button>
            </Link>
          ) : subscription.subscribed && (
            <Button variant="ghost" size="sm" onClick={openCustomerPortal}>
              <Settings className="w-4 h-4" />
            </Button>
          )}
        </div>

        {/* Usage stats */}
        <div className="space-y-3">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-display font-bold text-foreground">
              {quota.plan_type === 'enterprise' ? '∞' : quota.credits_remaining}
            </span>
            <span className="text-sm text-muted-foreground">
              {quota.plan_type === 'enterprise' 
                ? 'Unlimited credits' 
                : `${quota.credits_used} of ${quota.credits_limit} used`}
            </span>
          </div>

          {quota.plan_type !== 'enterprise' && (
            <Progress 
              value={usagePercentage} 
              className={`h-2 ${isAtLimit ? '[&>div]:bg-destructive' : isNearLimit ? '[&>div]:bg-yellow-500' : ''}`}
            />
          )}
        </div>
      </div>

      {/* Warning banner */}
      {isNearLimit && !isAtLimit && (
        <div className="px-6 py-3 bg-yellow-500/10 border-t border-yellow-500/20 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-yellow-500" />
          <p className="text-sm text-yellow-500">
            You're running low on credits. Consider upgrading for more.
          </p>
        </div>
      )}

      {isAtLimit && (
        <div className="px-6 py-3 bg-destructive/10 border-t border-destructive/20 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-destructive" />
          <p className="text-sm text-destructive">
            You've used all your credits this month.{' '}
            <Link to="/pricing" className="underline font-medium hover:no-underline">
              Upgrade now
            </Link>
          </p>
        </div>
      )}
    </div>
  );
};
