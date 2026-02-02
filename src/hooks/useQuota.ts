import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export interface QuotaInfo {
  plan_type: 'free' | 'pro' | 'enterprise';
  credits_used: number;
  credits_limit: number;
  credits_remaining: number;
  can_generate: boolean;
}

const defaultQuota: QuotaInfo = {
  plan_type: 'free',
  credits_used: 0,
  credits_limit: 3,
  credits_remaining: 3,
  can_generate: true,
};

export const useQuota = () => {
  const { user } = useAuth();
  const [quota, setQuota] = useState<QuotaInfo>(defaultQuota);
  const [loading, setLoading] = useState(true);

  const fetchQuota = useCallback(async (showLoading = true): Promise<QuotaInfo | null> => {
    if (!user) {
      setQuota(defaultQuota);
      setLoading(false);
      return null;
    }

    if (showLoading) setLoading(true);

    try {
      const { data, error } = await supabase.rpc('check_user_quota', {
        user_id: user.id,
      });

      if (error) {
        console.error('Error fetching quota:', error);
        return null;
      }

      if (data) {
        const quotaData = data as unknown as QuotaInfo;
        setQuota(quotaData);
        return quotaData;
      }
      return null;
    } catch (error) {
      console.error('Error fetching quota:', error);
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  const deductCredit = useCallback(async (): Promise<{ success: boolean; message: string }> => {
    if (!user) {
      return { success: false, message: 'Not authenticated' };
    }

    try {
      const { data, error } = await supabase.rpc('deduct_user_credit', {
        user_id: user.id,
      });

      if (error) {
        console.error('Error deducting credit:', error);
        return { success: false, message: error.message };
      }

      const result = data as { success: boolean; message: string; credits_used: number; credits_limit: number; credits_remaining: number };
      
      if (result.success) {
        // Update local state immediately
        setQuota(prev => ({
          ...prev,
          credits_used: result.credits_used,
          credits_remaining: result.credits_remaining,
          can_generate: result.credits_remaining > 0 || prev.plan_type === 'enterprise',
        }));
        
        // Force fetch from database to ensure consistency after deduction
        await fetchQuota(false);
      }

      return { success: result.success, message: result.message };
    } catch (error) {
      console.error('Error deducting credit:', error);
      return { success: false, message: 'Failed to deduct credit' };
    }
  }, [user, fetchQuota]);

  const refreshQuota = useCallback(async (): Promise<QuotaInfo | null> => {
    return await fetchQuota(false);
  }, [fetchQuota]);

  // Force refresh with retry logic for subscription updates
  const forceRefresh = useCallback(async (maxRetries = 5, delayMs = 1500) => {
    for (let i = 0; i < maxRetries; i++) {
      await new Promise(resolve => setTimeout(resolve, delayMs));
      await fetchQuota(false);
    }
  }, [fetchQuota]);

  useEffect(() => {
    fetchQuota();
  }, [fetchQuota]);

  // Subscribe to realtime profile changes
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('profile-changes')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'profiles',
          filter: `id=eq.${user.id}`,
        },
        (payload) => {
          console.log('Profile updated via realtime:', payload);
          const newData = payload.new as { 
            plan_type: string; 
            credits_used: number; 
            credits_limit: number 
          };
          
          setQuota(prev => ({
            ...prev,
            plan_type: newData.plan_type as 'free' | 'pro' | 'enterprise',
            credits_used: newData.credits_used,
            credits_limit: newData.credits_limit,
            credits_remaining: newData.credits_limit - newData.credits_used,
            can_generate: newData.credits_used < newData.credits_limit || newData.plan_type === 'enterprise',
          }));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const usagePercentage = quota.credits_limit > 0 
    ? (quota.credits_used / quota.credits_limit) * 100 
    : 0;

  const isNearLimit = usagePercentage >= 80 && usagePercentage < 100;
  const isAtLimit = !quota.can_generate && quota.plan_type !== 'enterprise';

  return {
    quota,
    loading,
    deductCredit,
    refreshQuota,
    forceRefresh,
    usagePercentage,
    isNearLimit,
    isAtLimit,
  };
};
