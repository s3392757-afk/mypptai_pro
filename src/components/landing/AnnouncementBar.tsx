import { useState, useEffect } from 'react';
import { X, Sparkles, ArrowRight } from 'lucide-react';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { useAuth } from '@/hooks/useAuth';
import { useSubscription, STRIPE_PRICES } from '@/hooks/useSubscription';
import { useAuthModal } from '@/contexts/AuthModalContext';
import { cn } from '@/lib/utils';
import CountdownTimer from './CountdownTimer';

// 50% off coupon ID created in Stripe
const DEAL_COUPON_ID = 'ts6eDE7M';

const AnnouncementBar = () => {
  const { settings, loading } = useSiteSettings();
  const { user } = useAuth();
  const { createCheckout, checkoutLoading } = useSubscription();
  const { openAuthModal } = useAuthModal();
  const [dismissed, setDismissed] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if previously dismissed
    const dismissedKey = `announcement-dismissed-${settings.announcement_text}`;
    const wasDismissed = localStorage.getItem(dismissedKey) === 'true';
    
    if (!wasDismissed && settings.announcement_enabled) {
      setIsVisible(true);
    }
  }, [settings.announcement_text, settings.announcement_enabled]);

  const handleDismiss = () => {
    setDismissed(true);
    setIsVisible(false);
    const dismissedKey = `announcement-dismissed-${settings.announcement_text}`;
    localStorage.setItem(dismissedKey, 'true');
  };

  if (loading || !settings.announcement_enabled || dismissed || !isVisible) {
    return null;
  }

  const bgStyle = settings.announcement_bg_gradient || 'from-primary via-primary/90 to-accent';

  return (
    <div 
      className={cn(
        "relative overflow-hidden bg-gradient-to-r py-2 sm:py-2.5 px-2 sm:px-4 sticky top-0 z-[100]",
        bgStyle
      )}
    >
      {/* Animated background effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/2 -left-1/4 w-1/2 h-full bg-white/10 rotate-12 animate-pulse" />
        <div className="absolute -top-1/2 -right-1/4 w-1/2 h-full bg-white/5 -rotate-12 animate-pulse delay-300" />
      </div>

      <div className="container mx-auto relative flex items-center justify-center gap-1.5 sm:gap-3 flex-wrap sm:flex-nowrap">
        {/* Sparkle icon with animation - hidden on very small screens */}
        <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white animate-pulse shrink-0 hidden xs:block" />
        
        {/* Announcement text */}
        <p className="text-xs sm:text-sm font-medium text-white text-center leading-tight">
          {settings.announcement_text}
        </p>

        {/* CTA Button - handles deal checkout */}
        {settings.announcement_link_text && (
          <button
            onClick={() => {
              if (!user) {
                openAuthModal({ isDealMode: true });
              } else {
                createCheckout(STRIPE_PRICES.pro, DEAL_COUPON_ID);
              }
            }}
            disabled={checkoutLoading}
            className="inline-flex items-center gap-1 px-2 sm:px-3 py-0.5 sm:py-1 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full text-xs sm:text-sm font-semibold text-white transition-all duration-200 hover:scale-105 shrink-0 group disabled:opacity-50"
          >
            {checkoutLoading ? '...' : settings.announcement_link_text}
            <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
          </button>
        )}

        {/* Compact Countdown Timer - only shows on larger screens */}
        <CountdownTimer compact className="hidden md:flex ml-2" />

        {/* Dismiss button */}
        {settings.announcement_dismissible && (
          <button
            onClick={handleDismiss}
            className="absolute right-1 sm:right-4 p-0.5 sm:p-1 hover:bg-white/20 rounded-full transition-colors shrink-0"
            aria-label="Dismiss announcement"
          >
            <X className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
          </button>
        )}
      </div>
    </div>
  );
};

export default AnnouncementBar;
