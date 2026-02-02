import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useToast } from './use-toast';

export interface AdminUser {
  id: string;
  email: string;
  display_name: string | null;
  plan_type: string;
  credits_used: number;
  credits_limit: number;
  role: string;
  created_at: string;
  last_sign_in: string | null;
}

export interface AdminStats {
  totalUsers: number;
  proUsers: number;
  enterpriseUsers: number;
  freeUsers: number;
  totalPresentations: number;
  totalCreditsUsed: number;
  newUsersThisMonth: number;
  newUsersLastMonth: number;
  userGrowthPercent: number;
  usersByDate: Array<{ date: string; count: number }>;
  presentationsByDate: Array<{ date: string; count: number }>;
  estimatedMonthlyRevenue: number;
}

export const useAdmin = () => {
  const { session } = useAuth();
  const { toast } = useToast();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const checkAdminRole = useCallback(async () => {
    if (!session) return false;
    
    try {
      const { data, error } = await supabase.rpc('has_role', {
        _user_id: session.user.id,
        _role: 'admin',
      });
      
      if (error) throw error;
      return data === true;
    } catch (error) {
      console.error('Error checking admin role:', error);
      return false;
    }
  }, [session]);

  const fetchUsers = useCallback(async () => {
    if (!session) return;

    try {
      const { data, error } = await supabase.functions.invoke('admin-users', {
        body: { action: 'list' },
        headers: { Authorization: `Bearer ${session.access_token}` },
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);
      
      setUsers(data.users || []);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast({
        title: 'Error fetching users',
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: 'destructive',
      });
    }
  }, [session, toast]);

  const fetchStats = useCallback(async () => {
    if (!session) return;

    try {
      const { data, error } = await supabase.functions.invoke('admin-users', {
        body: { action: 'get-stats' },
        headers: { Authorization: `Bearer ${session.access_token}` },
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);
      
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }, [session]);

  const fetchSettings = useCallback(async () => {
    if (!session) return;

    try {
      const { data, error } = await supabase.functions.invoke('admin-settings', {
        body: { action: 'get' },
        headers: { Authorization: `Bearer ${session.access_token}` },
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);
      
      setSettings(data.settings || {});
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  }, [session]);

  const updateUserPlan = useCallback(async (
    targetUserId: string, 
    plan_type: string, 
    credits_limit: number,
    credits_used?: number
  ) => {
    if (!session) return false;

    try {
      const { data, error } = await supabase.functions.invoke('admin-users', {
        body: { 
          action: 'update-plan', 
          targetUserId, 
          plan_type, 
          credits_limit,
          credits_used,
        },
        headers: { Authorization: `Bearer ${session.access_token}` },
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);

      toast({
        title: 'User updated',
        description: `Plan changed to ${plan_type}`,
      });

      await fetchUsers();
      return true;
    } catch (error) {
      console.error('Error updating user:', error);
      toast({
        title: 'Update failed',
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: 'destructive',
      });
      return false;
    }
  }, [session, toast, fetchUsers]);

  const setUserRole = useCallback(async (targetUserId: string, role: string) => {
    if (!session) return false;

    try {
      const { data, error } = await supabase.functions.invoke('admin-users', {
        body: { action: 'set-role', targetUserId, role },
        headers: { Authorization: `Bearer ${session.access_token}` },
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);

      toast({
        title: 'Role updated',
        description: `User role changed to ${role}`,
      });

      await fetchUsers();
      return true;
    } catch (error) {
      console.error('Error setting role:', error);
      toast({
        title: 'Update failed',
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: 'destructive',
      });
      return false;
    }
  }, [session, toast, fetchUsers]);

  const saveSetting = useCallback(async (key: string, value: string) => {
    if (!session) return false;

    try {
      const { data, error } = await supabase.functions.invoke('admin-settings', {
        body: { action: 'set', key, value },
        headers: { Authorization: `Bearer ${session.access_token}` },
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);

      setSettings(prev => ({ ...prev, [key]: value }));
      toast({
        title: 'Setting saved',
        description: `${key} has been updated`,
      });

      return true;
    } catch (error) {
      console.error('Error saving setting:', error);
      toast({
        title: 'Save failed',
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: 'destructive',
      });
      return false;
    }
  }, [session, toast]);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      const adminStatus = await checkAdminRole();
      setIsAdmin(adminStatus);
      
      if (adminStatus) {
        await Promise.all([fetchUsers(), fetchStats(), fetchSettings()]);
      }
      setLoading(false);
    };

    if (session) {
      init();
    }
  }, [session, checkAdminRole, fetchUsers, fetchStats, fetchSettings]);

  return {
    isAdmin,
    users,
    stats,
    settings,
    loading,
    fetchUsers,
    fetchStats,
    updateUserPlan,
    setUserRole,
    saveSetting,
  };
};
