import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, stripe-signature",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[STRIPE-WEBHOOK] ${step}${detailsStr}`);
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
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Webhook received");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");
    if (!webhookSecret) throw new Error("STRIPE_WEBHOOK_SECRET is not set");
    if (!supabaseUrl) throw new Error("SUPABASE_URL is not set");
    if (!serviceRoleKey) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false },
    });

    // Get the raw body and signature
    const body = await req.text();
    const signature = req.headers.get("stripe-signature");

    if (!signature) {
      logStep("No Stripe signature found");
      return new Response(JSON.stringify({ error: "No Stripe signature" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Verify the webhook signature
    let event: Stripe.Event;
    try {
      event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);
      logStep("Webhook signature verified", { type: event.type, id: event.id });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      logStep("Webhook signature verification failed", { error: errorMessage });
      return new Response(JSON.stringify({ error: `Webhook signature verification failed: ${errorMessage}` }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Helper function to get user by email
    async function getUserByEmail(email: string) {
      const { data, error } = await supabase.auth.admin.listUsers();
      if (error) {
        logStep("Error listing users", { error: error.message });
        return null;
      }
      return data.users.find(u => u.email?.toLowerCase() === email.toLowerCase());
    }

    // Helper function to update user profile
    async function updateUserProfile(userId: string, planType: string, creditsLimit: number, resetCredits: boolean = false) {
      const updateData: any = {
        plan_type: planType,
        credits_limit: creditsLimit,
      };
      
      if (resetCredits) {
        updateData.credits_used = 0;
      }

      const { error } = await supabase
        .from("profiles")
        .update(updateData)
        .eq("id", userId);

      if (error) {
        logStep("Error updating profile", { error: error.message, userId });
        return false;
      }
      logStep("Profile updated", { userId, planType, creditsLimit, resetCredits });
      return true;
    }

    // Handle different event types
    switch (event.type) {
      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        logStep("Processing subscription event", { 
          type: event.type,
          subscriptionId: subscription.id, 
          status: subscription.status,
          customerId: subscription.customer 
        });

        // Only process active subscriptions
        if (subscription.status !== "active" && subscription.status !== "trialing") {
          logStep("Subscription not active, skipping", { status: subscription.status });
          break;
        }

        // Get customer email
        const customer = await stripe.customers.retrieve(subscription.customer as string);
        if (!customer || customer.deleted) {
          logStep("Customer not found or deleted");
          break;
        }

        const customerEmail = (customer as Stripe.Customer).email;
        if (!customerEmail) {
          logStep("Customer has no email");
          break;
        }

        // Find user by email
        const user = await getUserByEmail(customerEmail);
        if (!user) {
          logStep("User not found for email", { email: customerEmail });
          break;
        }

        // Determine plan from subscription
        const firstItem = subscription.items?.data?.[0];
        const priceId = firstItem?.price?.id;
        const productId = firstItem?.price?.product as string | undefined;

        const planInfo =
          (priceId && PRICE_PLAN_MAP[priceId]) ||
          (productId && PRODUCT_PLAN_MAP[productId]) ||
          { plan: "pro", limit: 100 }; // Default to pro if unknown

        logStep("Determined plan", { priceId, productId, plan: planInfo.plan });

        // Get current profile to check if this is an upgrade
        const { data: currentProfile } = await supabase
          .from("profiles")
          .select("plan_type")
          .eq("id", user.id)
          .single();

        const isUpgrade = !currentProfile || 
          currentProfile.plan_type === 'free' || 
          (currentProfile.plan_type === 'pro' && planInfo.plan === 'enterprise');

        await updateUserProfile(user.id, planInfo.plan, planInfo.limit, isUpgrade);
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        logStep("Processing subscription deletion", { 
          subscriptionId: subscription.id,
          customerId: subscription.customer 
        });

        // Get customer email
        const customer = await stripe.customers.retrieve(subscription.customer as string);
        if (!customer || customer.deleted) {
          logStep("Customer not found or deleted");
          break;
        }

        const customerEmail = (customer as Stripe.Customer).email;
        if (!customerEmail) {
          logStep("Customer has no email");
          break;
        }

        // Find user by email
        const user = await getUserByEmail(customerEmail);
        if (!user) {
          logStep("User not found for email", { email: customerEmail });
          break;
        }

        // Downgrade to free plan
        await updateUserProfile(user.id, "free", 3, false);
        logStep("User downgraded to free plan", { userId: user.id });
        break;
      }

      case "invoice.payment_succeeded": {
        const invoice = event.data.object as Stripe.Invoice;
        logStep("Invoice payment succeeded", { 
          invoiceId: invoice.id,
          customerId: invoice.customer,
          amountPaid: invoice.amount_paid 
        });

        // This is mainly for logging/tracking successful renewals
        // The subscription.updated event handles the actual profile update
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        logStep("Invoice payment failed", { 
          invoiceId: invoice.id,
          customerId: invoice.customer 
        });

        // Get customer email
        const customer = await stripe.customers.retrieve(invoice.customer as string);
        if (!customer || customer.deleted) {
          logStep("Customer not found or deleted");
          break;
        }

        const customerEmail = (customer as Stripe.Customer).email;
        if (!customerEmail) {
          logStep("Customer has no email");
          break;
        }

        // Find user by email
        const user = await getUserByEmail(customerEmail);
        if (!user) {
          logStep("User not found for email", { email: customerEmail });
          break;
        }

        // Note: We don't immediately downgrade on payment failure
        // Stripe will retry the payment and eventually cancel the subscription
        // which triggers customer.subscription.deleted
        logStep("Payment failed - Stripe will retry or cancel subscription", { userId: user.id });
        break;
      }

      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        logStep("Checkout session completed", { 
          sessionId: session.id,
          customerId: session.customer,
          mode: session.mode 
        });
        // Subscription events will handle the actual profile update
        break;
      }

      default:
        logStep("Unhandled event type", { type: event.type });
    }

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
