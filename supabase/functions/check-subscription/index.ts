import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CHECK-SUBSCRIPTION] ${step}${detailsStr}`);
};

// Product/price ID to plan type mapping
const PRODUCT_PLAN_MAP: Record<string, { plan: string; limit: number }> = {
  "prod_TeMtsr00wcVGAV": { plan: "pro", limit: 100 },
  "prod_TeMtH3ZIGZ5RMu": { plan: "enterprise", limit: 999999 },
};

const PRICE_PLAN_MAP: Record<string, { plan: string; limit: number }> = {
  "price_1Sh49nQsuphRCiS2DXIMj5EQ": { plan: "pro", limit: 100 },
  "price_1Sh4A0QsuphRCiS2ITZHxqFj": { plan: "enterprise", limit: 999999 },
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

    if (!supabaseUrl) throw new Error("SUPABASE_URL is not set");
    if (!supabaseAnonKey) throw new Error("SUPABASE_ANON_KEY is not set");
    if (!serviceRoleKey) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");

    // Parse authorization header robustly
    const authHeader = req.headers.get("Authorization") || req.headers.get("authorization");
    logStep("Auth header check", { hasHeader: !!authHeader });

    if (!authHeader) {
      logStep("No authorization header - returning 401");
      return new Response(JSON.stringify({ 
        error: "No authorization header provided",
        subscribed: false,
        plan_type: "free",
        credits_limit: 3,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 401,
      });
    }

    // Extract token - handle "Bearer " prefix case-insensitively
    const token = authHeader.replace(/^bearer\s+/i, "").trim();
    
    if (!token || token.length < 10) {
      logStep("Invalid token format", { tokenLength: token?.length || 0 });
      return new Response(JSON.stringify({ 
        error: "Invalid access token",
        subscribed: false,
        plan_type: "free",
        credits_limit: 3,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 401,
      });
    }

    logStep("Token parsed", { tokenLength: token.length });

    // Use ANON key client with the user's JWT for validation
    // This avoids the "session storage" issue that causes "Auth session missing!"
    const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey, {
      global: {
        headers: { Authorization: `Bearer ${token}` },
      },
      auth: { persistSession: false },
    });

    // Validate user by explicitly passing the token
    const { data: userData, error: userError } = await supabaseAuth.auth.getUser(token);

    if (userError || !userData.user) {
      logStep("User validation failed", { 
        error: userError?.message || 'User not found',
        hasUser: !!userData?.user 
      });
      return new Response(JSON.stringify({ 
        error: `Authentication failed: ${userError?.message || 'User not found'}`,
        subscribed: false,
        plan_type: "free",
        credits_limit: 3,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 401,
      });
    }

    const user = userData.user;
    if (!user.email) {
      logStep("User email not available");
      return new Response(JSON.stringify({ 
        error: "User email not available",
        subscribed: false,
        plan_type: "free",
        credits_limit: 3,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 401,
      });
    }

    logStep("User authenticated", { userId: user.id, email: user.email });

    // Create admin client for database operations only
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false },
    });

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });
    
    if (customers.data.length === 0) {
      logStep("No Stripe customer found, returning free tier");
      return new Response(JSON.stringify({ 
        subscribed: false,
        plan_type: "free",
        credits_limit: 3,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const customerId = customers.data[0].id;
    logStep("Found Stripe customer", { customerId });

    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      status: "active",
      limit: 1,
    });

    const hasActiveSub = subscriptions.data.length > 0;
    let planType = "free";
    let creditsLimit = 3;
    let subscriptionEnd = null;
    let productId = null;

    if (hasActiveSub) {
      const subscription = subscriptions.data[0];

      const periodEnd = (subscription as any).current_period_end;
      subscriptionEnd = typeof periodEnd === "number" ? new Date(periodEnd * 1000).toISOString() : null;

      const firstItem = subscription.items?.data?.[0];
      const priceId = (firstItem?.price as any)?.id as string | undefined;
      productId = ((firstItem?.price as any)?.product as string | undefined) ?? null;

      const planInfo =
        (priceId && PRICE_PLAN_MAP[priceId]) ||
        (productId && PRODUCT_PLAN_MAP[productId]) ||
        null;

      if (planInfo) {
        planType = planInfo.plan;
        creditsLimit = planInfo.limit;
      } else {
        // If there's an active subscription but we don't recognize the SKU, default to Pro
        planType = "pro";
        creditsLimit = 100;
        logStep("Unknown plan mapping, defaulting to Pro", { priceId, productId });
      }

      logStep("Active subscription found", {
        subscriptionId: subscription.id,
        priceId,
        productId,
        planType,
        creditsLimit,
        subscriptionEnd,
      });

      // Get user's current profile to check if this is an upgrade
      const { data: currentProfile } = await supabaseAdmin
        .from("profiles")
        .select("plan_type, credits_used")
        .eq("id", user.id)
        .single();

      // Only reset credits if upgrading to a higher tier
      const isUpgrade = currentProfile?.plan_type !== planType && 
        (currentProfile?.plan_type === 'free' || 
         (currentProfile?.plan_type === 'pro' && planType === 'enterprise'));

      // Update user's profile - only reset credits if upgrading
      const { error: updateError } = await supabaseAdmin
        .from("profiles")
        .update({
          plan_type: planType,
          credits_limit: creditsLimit,
          ...(isUpgrade ? { credits_used: 0 } : {}),
        })
        .eq("id", user.id);

      if (updateError) {
        logStep("Error updating profile", { error: updateError.message });
      } else if (isUpgrade) {
        logStep("Plan upgraded - credits reset", { from: currentProfile?.plan_type, to: planType });
      } else {
        logStep("Subscription verified - credits preserved", { planType, creditsUsed: currentProfile?.credits_used });
      }
    } else {
      logStep("No active subscription found");
      
      // Reset to free plan if no subscription
      await supabaseAdmin
        .from("profiles")
        .update({ 
          plan_type: "free", 
          credits_limit: 3 
        })
        .eq("id", user.id);
    }

    return new Response(JSON.stringify({
      subscribed: hasActiveSub,
      plan_type: planType,
      credits_limit: creditsLimit,
      product_id: productId,
      subscription_end: subscriptionEnd,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    
    // Return 200 with error in body to prevent UI crashes
    return new Response(JSON.stringify({ 
      error: errorMessage,
      subscribed: false,
      plan_type: "free",
      credits_limit: 3,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200, // Changed from 500 to prevent blank screen
    });
  }
});
