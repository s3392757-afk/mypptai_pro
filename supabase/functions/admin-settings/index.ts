import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : "";
  console.log(`[ADMIN-SETTINGS] ${step}${detailsStr}`);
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

    // IMPORTANT: supabase-js@2.57.2 requires passing the JWT into getUser(jwt)
    // (calling getUser() without args will throw "Auth session missing!" in edge runtimes)
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      {
        global: { headers: { Authorization: authHeader } },
        auth: { persistSession: false },
      }
    );

    logStep("Auth header received", {
      hasBearer: authHeader.toLowerCase().startsWith("bearer "),
      tokenLength: token.length,
    });

    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Auth error: ${userError.message}`);

    const userId = userData.user?.id;
    if (!userId) throw new Error("User not found");

    // Check if user is admin
    const { data: isAdmin } = await supabase.rpc("has_role", {
      _user_id: userId,
      _role: "admin",
    });

    if (!isAdmin) {
      return new Response(
        JSON.stringify({ error: "Unauthorized - Admin access required" }),
        {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    logStep("Admin verified", { userId });

    const { action, ...params } = await req.json();
    logStep("Action received", { action, params });

    switch (action) {
      case "get": {
        const { data: settings, error } = await supabase
          .from("admin_settings")
          .select("key, value, updated_at");

        if (error) throw error;

        // Convert to object
        const settingsObj: Record<string, string> = {};
        settings?.forEach((s) => {
          settingsObj[s.key] = s.value || "";
        });

        logStep("Settings fetched", { keys: Object.keys(settingsObj) });
        return new Response(JSON.stringify({ settings: settingsObj }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "set": {
        const { key, value } = params;

        const { error } = await supabase
          .from("admin_settings")
          .upsert(
            {
              key,
              value,
              updated_at: new Date().toISOString(),
              updated_by: userId,
            },
            {
              onConflict: "key",
            }
          );

        if (error) throw error;

        logStep("Setting saved", { key });
        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "delete": {
        const { key } = params;

        const { error } = await supabase.from("admin_settings").delete().eq("key", key);

        if (error) throw error;

        logStep("Setting deleted", { key });
        return new Response(JSON.stringify({ success: true }), {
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
