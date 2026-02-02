import { useQuota } from '@/hooks/useQuota';
import { AlertTriangle, Crown, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { useState } from 'react';

export const QuotaWarning = () => {
  const { quota, isNearLimit, isAtLimit } = useQuota();
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || (!isNearLimit && !isAtLimit)) {
    return null;
  }

  if (isAtLimit) {
    return (
      <div className="rounded-lg bg-destructive/10 border border-destructive/30 p-4 mb-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <h4 className="font-medium text-destructive mb-1">
              Credit Limit Reached
            </h4>
            <p className="text-sm text-destructive/80 mb-3">
              You've used all {quota.credits_limit} presentations this month. 
              Upgrade your plan to continue creating presentations.
            </p>
            <Link to="/pricing">
              <Button size="sm" variant="destructive">
                <Crown className="w-4 h-4 mr-1" />
                Upgrade Now
              </Button>
            </Link>
          </div>
          <button 
            onClick={() => setDismissed(true)}
            className="text-destructive/60 hover:text-destructive"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg bg-yellow-500/10 border border-yellow-500/30 p-4 mb-4">
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-yellow-500 mt-0.5 flex-shrink-0" />
        <div className="flex-1">
          <h4 className="font-medium text-yellow-500 mb-1">
            Running Low on Credits
          </h4>
          <p className="text-sm text-yellow-500/80">
            You have {quota.credits_remaining} of {quota.credits_limit} presentations remaining this month.
          </p>
        </div>
        <button 
          onClick={() => setDismissed(true)}
          className="text-yellow-500/60 hover:text-yellow-500"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
