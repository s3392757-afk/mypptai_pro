import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useToast } from './use-toast';

export interface SubscriptionInfo {
  subscribed: boolean;
  plan_type: 'free' | 'pro' | 'enterprise';
  credits_limit: number;
  product_id: string | null;
  subscription_end: string | null;
}

// Stripe price IDs
export const STRIPE_PRICES = {
  pro: 'price_1Sh49nQsuphRCiS2DXIMj5EQ',
  enterprise: 'price_1Sh4A0QsuphRCiS2ITZHxqFj',
} as const;

export const PLAN_DETAILS = {
  free: {
    name: 'Free',
    price: 0,
    credits: 3,
    features: [
      '3 presentations per month',
      'Basic AI generation',
      'PDF export',
      'Standard templates',
    ],
  },
  pro: {
    name: 'Pro',
    price: 19,
    credits: 100,
    features: [
      '100 presentations per month',
      'Advanced AI generation',
      'PDF export',
      'All templates',
      'Priority support',
    ],
  },
  enterprise: {
    name: 'Enterprise',
    price: 49,
    credits: -1, // unlimited
    features: [
      'Unlimited presentations',
      'Priority AI generation',
      'PDF export',
      'All templates',
      'Priority support',
      'Custom branding (coming soon)',
    ],
  },
} as const;

const defaultSubscription: SubscriptionInfo = {
  subscribed: false,
  plan_type: 'free',
  credits_limit: 3,
  product_id: null,
  subscription_end: null,
};

export const useSubscription = () => {
  const { user, session, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [subscription, setSubscription] = useState<SubscriptionInfo>(defaultSubscription);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const retryCountRef = useRef(0);
  const maxRetries = 1;

  const checkSubscription = useCallback(async (isRetry = false) => {
    // Wait for auth to finish loading before checking subscription
    if (authLoading) {
      return;
    }

    if (!user || !session?.access_token) {
      setSubscription(defaultSubscription);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase.functions.invoke('check-subscription', {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (error) {
        console.error('Error checking subscription:', error);
        
        // Try session refresh once on auth-like errors
        if (!isRetry && retryCountRef.current < maxRetries) {
          retryCountRef.current++;
          console.log('Attempting session refresh and retry...');
          const { data: refreshData, error: refreshError } = await supabase.auth.refreshSession();
          
          if (!refreshError && refreshData.session) {
            // Retry with refreshed session
            setTimeout(() => checkSubscription(true), 500);
            return;
          }
        }
        
        // Preserve existing state on failure
        console.warn('Preserving current subscription state due to error');
        setLoading(false);
        return;
      }

      // Reset retry count on success
      retryCountRef.current = 0;

      if (data && !data.error) {
        setSubscription(data as SubscriptionInfo);
      } else if (data?.error) {
        // Server returned an error but with fallback data
        console.warn('Server returned error with fallback:', data.error);
        // Still use the fallback data if provided
        if (data.plan_type) {
          setSubscription({
            subscribed: data.subscribed ?? false,
            plan_type: data.plan_type ?? 'free',
            credits_limit: data.credits_limit ?? 3,
            product_id: data.product_id ?? null,
            subscription_end: data.subscription_end ?? null,
          });
        }
      }
    } catch (error) {
      console.error('Error checking subscription:', error);
      // Preserve existing state on any error
      console.warn('Preserving current subscription state due to exception');
    } finally {
      setLoading(false);
    }
  }, [user, session, authLoading]);

  const createCheckout = useCallback(async (priceId: string, couponId?: string) => {
    if (!user || !session) {
      toast({
        title: 'Authentication required',
        description: 'Please sign in to upgrade your plan.',
        variant: 'destructive',
      });
      return;
    }

    setCheckoutLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { priceId, couponId },
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (error) {
        throw new Error(error.message);
      }

      if (data?.url) {
        window.open(data.url, '_blank');
      }
    } catch (error) {
      console.error('Error creating checkout:', error);
      toast({
        title: 'Checkout failed',
        description: error instanceof Error ? error.message : 'Failed to create checkout session',
        variant: 'destructive',
      });
    } finally {
      setCheckoutLoading(false);
    }
  }, [user, session, toast]);

  const openCustomerPortal = useCallback(async () => {
    if (!user || !session) {
      toast({
        title: 'Authentication required',
        description: 'Please sign in to manage your subscription.',
        variant: 'destructive',
      });
      return;
    }

    try {
      const { data, error } = await supabase.functions.invoke('customer-portal', {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (error) {
        throw new Error(error.message);
      }

      if (data?.url) {
        window.open(data.url, '_blank');
      }
    } catch (error) {
      console.error('Error opening customer portal:', error);
      toast({
        title: 'Failed to open portal',
        description: error instanceof Error ? error.message : 'Failed to open customer portal',
        variant: 'destructive',
      });
    }
  }, [user, session, toast]);

  // Check subscription on mount and when user/auth state changes
  // Only runs when there's a valid session
  useEffect(() => {
    if (!authLoading && user && session) {
      checkSubscription();
    } else if (!authLoading && !user) {
      // Reset to default when logged out
      setSubscription(defaultSubscription);
      setLoading(false);
    }
  }, [checkSubscription, authLoading, user, session]);

  // Auto-refresh subscription every minute (only when authenticated)
  useEffect(() => {
    if (!user || !session || authLoading) return;
    
    const interval = setInterval(() => checkSubscription(), 60000);
    return () => clearInterval(interval);
  }, [user, session, authLoading, checkSubscription]);

  // Realtime subscription to profiles table for instant updates after payment
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('subscription-profile-changes')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'profiles',
          filter: `id=eq.${user.id}`,
        },
        (payload) => {
          console.log('Subscription profile updated via realtime:', payload);
          // Immediately re-check subscription status
          checkSubscription();
          
          // Show toast if plan changed
          const newPlan = (payload.new as any)?.plan_type;
          const oldPlan = (payload.old as any)?.plan_type;
          if (newPlan && oldPlan && newPlan !== oldPlan) {
            toast({
              title: 'Subscription Updated',
              description: `Your plan has been updated to ${newPlan.charAt(0).toUpperCase() + newPlan.slice(1)}!`,
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, checkSubscription, toast]);

  return {
    subscription,
    loading,
    checkoutLoading,
    checkSubscription,
    createCheckout,
    openCustomerPortal,
  };
};
