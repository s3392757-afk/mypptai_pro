import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[ADMIN-USERS] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    logStep("Function started");

    // Verify admin role
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header");

    const token = authHeader.toLowerCase().startsWith("bearer ")
      ? authHeader.slice(7).trim()
      : authHeader.trim();

    if (!token) throw new Error("No bearer token");

    // Create a client with the user's JWT to validate authentication
    // IMPORTANT: supabase-js@2.57.2 requires passing the JWT into getUser(jwt)
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      {
        global: { headers: { Authorization: authHeader } },
        auth: { persistSession: false },
      }
    );

    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Auth error: ${userError.message}`);
    
    const userId = userData.user?.id;
    if (!userId) throw new Error("User not found");

    // Check if user is admin
    const { data: isAdmin } = await supabase.rpc('has_role', { 
      _user_id: userId, 
      _role: 'admin' 
    });

    if (!isAdmin) {
      return new Response(JSON.stringify({ error: "Unauthorized - Admin access required" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    logStep("Admin verified", { userId });

    const { action, ...params } = await req.json();
    logStep("Action received", { action, params });

    switch (action) {
      case 'list': {
        // Get all users with their profiles and roles
        const { data: profiles, error: profilesError } = await supabase
          .from('profiles')
          .select('*')
          .order('created_at', { ascending: false });

        if (profilesError) throw profilesError;

        // Get auth users for email
        const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers();
        if (authError) throw authError;

        // Get roles
        const { data: roles } = await supabase
          .from('user_roles')
          .select('user_id, role');

        // Merge data
        const users = profiles?.map(profile => {
          const authUser = authUsers.users.find(u => u.id === profile.id);
          const userRole = roles?.find(r => r.user_id === profile.id);
          return {
            ...profile,
            email: authUser?.email,
            role: userRole?.role || 'user',
            last_sign_in: authUser?.last_sign_in_at,
          };
        }) || [];

        logStep("Users fetched", { count: users.length });
        return new Response(JSON.stringify({ users }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case 'update-plan': {
        const { targetUserId, plan_type, credits_limit, credits_used } = params;
        
        const { error } = await supabase
          .from('profiles')
          .update({ 
            plan_type, 
            credits_limit,
            credits_used: credits_used ?? 0,
          })
          .eq('id', targetUserId);

        if (error) throw error;
        
        logStep("Plan updated", { targetUserId, plan_type, credits_limit });
        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case 'set-role': {
        const { targetUserId, role } = params;
        
        // Upsert role
        const { error } = await supabase
          .from('user_roles')
          .upsert({ 
            user_id: targetUserId, 
            role 
          }, { 
            onConflict: 'user_id,role' 
          });

        if (error) throw error;
        
        logStep("Role set", { targetUserId, role });
        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case 'get-stats': {
        // Get user counts
        const { count: totalUsers } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true });

        const { count: proUsers } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .eq('plan_type', 'pro');

        const { count: enterpriseUsers } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .eq('plan_type', 'enterprise');

        const { count: totalPresentations } = await supabase
          .from('presentations')
          .select('*', { count: 'exact', head: true });

        // Get total credits used
        const { data: creditsData } = await supabase
          .from('profiles')
          .select('credits_used');
        
        const totalCreditsUsed = creditsData?.reduce((sum, p) => sum + (p.credits_used || 0), 0) || 0;

        // Get user signups by date (last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        
        const { data: recentUsers } = await supabase
          .from('profiles')
          .select('created_at')
          .gte('created_at', thirtyDaysAgo.toISOString());

        // Get presentations by date (last 30 days)
        const { data: recentPresentations } = await supabase
          .from('presentations')
          .select('created_at')
          .gte('created_at', thirtyDaysAgo.toISOString());

        // Aggregate by date
        const usersByDate: Record<string, number> = {};
        const presentationsByDate: Record<string, number> = {};
        
        for (let i = 0; i < 30; i++) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          const dateStr = date.toISOString().split('T')[0];
          usersByDate[dateStr] = 0;
          presentationsByDate[dateStr] = 0;
        }

        recentUsers?.forEach(u => {
          const dateStr = new Date(u.created_at).toISOString().split('T')[0];
          if (usersByDate[dateStr] !== undefined) {
            usersByDate[dateStr]++;
          }
        });

        recentPresentations?.forEach(p => {
          const dateStr = new Date(p.created_at).toISOString().split('T')[0];
          if (presentationsByDate[dateStr] !== undefined) {
            presentationsByDate[dateStr]++;
          }
        });

        // Convert to arrays sorted by date
        const usersByDateArray = Object.entries(usersByDate)
          .map(([date, count]) => ({ date, count }))
          .sort((a, b) => a.date.localeCompare(b.date));

        const presentationsByDateArray = Object.entries(presentationsByDate)
          .map(([date, count]) => ({ date, count }))
          .sort((a, b) => a.date.localeCompare(b.date));

        // Calculate new users this month vs last month
        const startOfThisMonth = new Date();
        startOfThisMonth.setDate(1);
        startOfThisMonth.setHours(0, 0, 0, 0);

        const startOfLastMonth = new Date(startOfThisMonth);
        startOfLastMonth.setMonth(startOfLastMonth.getMonth() - 1);

        const { count: newUsersThisMonth } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', startOfThisMonth.toISOString());

        const { count: newUsersLastMonth } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', startOfLastMonth.toISOString())
          .lt('created_at', startOfThisMonth.toISOString());

        const userGrowthPercent = (newUsersLastMonth || 0) > 0 
          ? Math.round(((newUsersThisMonth || 0) - (newUsersLastMonth || 0)) / (newUsersLastMonth || 1) * 100)
          : (newUsersThisMonth || 0) > 0 ? 100 : 0;

        // Calculate estimated MRR (Pro: $9, Enterprise: $29)
        const estimatedMonthlyRevenue = ((proUsers || 0) * 9) + ((enterpriseUsers || 0) * 29);

        const stats = {
          totalUsers: totalUsers || 0,
          proUsers: proUsers || 0,
          enterpriseUsers: enterpriseUsers || 0,
          freeUsers: (totalUsers || 0) - (proUsers || 0) - (enterpriseUsers || 0),
          totalPresentations: totalPresentations || 0,
          totalCreditsUsed,
          newUsersThisMonth: newUsersThisMonth || 0,
          newUsersLastMonth: newUsersLastMonth || 0,
          userGrowthPercent,
          usersByDate: usersByDateArray,
          presentationsByDate: presentationsByDateArray,
          estimatedMonthlyRevenue,
        };

        logStep("Stats fetched", stats);
        return new Response(JSON.stringify(stats), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      default:
        throw new Error(`Unknown action: ${action}`);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
