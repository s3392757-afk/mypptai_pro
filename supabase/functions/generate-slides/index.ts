import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface SlideRequest {
  prompt: string;
  slideCount: number;
  style: string;
  includeImages?: boolean;
}

interface PixabayImage {
  id: number;
  webformatURL: string;
  largeImageURL: string;
  tags: string;
}

function getBearerToken(req: Request): string | null {
  const auth = req.headers.get("authorization") || req.headers.get("Authorization");
  if (!auth) return null;
  const match = auth.match(/^Bearer\s+(.+)$/i);
  return match?.[1] ?? null;
}

async function searchPixabayImage(query: string, apiKey: string): Promise<string | null> {
  try {
    const cleanQuery = query
      .replace(/[^\w\s]/g, "")
      .split(" ")
      .slice(0, 3)
      .join("+");

    const url = `https://pixabay.com/api/?key=${apiKey}&q=${encodeURIComponent(cleanQuery)}&image_type=photo&orientation=horizontal&per_page=5&safesearch=true`;

    const response = await fetch(url);

    if (!response.ok) {
      console.error("[generate-slides] Pixabay API error:", response.status);
      return null;
    }

    const data = await response.json();

    if (data.hits && data.hits.length > 0) {
      const randomIndex = Math.floor(Math.random() * Math.min(data.hits.length, 3));
      const image: PixabayImage = data.hits[randomIndex];
      return image.largeImageURL;
    }

    return null;
  } catch (error) {
    console.error("[generate-slides] Pixabay search error:", error);
    return null;
  }
}

// Validate and ensure slide has required content
function validateSlideContent(slide: any): any {
  const validatedSlide = { ...slide };

  // Ensure content exists for content-type slides
  if (["content", "image"].includes(validatedSlide.type)) {
    if (!validatedSlide.content || !Array.isArray(validatedSlide.content) || validatedSlide.content.length === 0) {
      validatedSlide.content = [
        "Key concept and definition to understand",
        "Important details and considerations",
        "Practical applications and examples"
      ];
    }
  }

  // Ensure columns exist for two-column slides
  if (validatedSlide.type === "two-column") {
    if (!validatedSlide.leftColumn || !Array.isArray(validatedSlide.leftColumn) || validatedSlide.leftColumn.length === 0) {
      validatedSlide.leftColumn = ["First perspective", "Supporting details", "Key evidence"];
    }
    if (!validatedSlide.rightColumn || !Array.isArray(validatedSlide.rightColumn) || validatedSlide.rightColumn.length === 0) {
      validatedSlide.rightColumn = ["Alternative view", "Contrasting points", "Additional context"];
    }
    // Clear content for two-column to avoid duplication
    validatedSlide.content = null;
  }

  // Ensure quote slides have author
  if (validatedSlide.type === "quote" && !validatedSlide.quoteAuthor) {
    validatedSlide.quoteAuthor = "Unknown";
  }

  return validatedSlide;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error("Backend auth is not configured");
    }

    const token = getBearerToken(req);
    if (!token) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const { data: userData, error: userError } = await supabaseAdmin.auth.getUser(token);
    const user = userData?.user;
    if (userError || !user) {
      console.error("[generate-slides] Invalid token:", userError);
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Quota check BEFORE expensive generation
    const { data: quotaData, error: quotaError } = await supabaseAdmin.rpc("check_user_quota", {
      user_id: user.id,
    });

    if (quotaError) {
      console.error("[generate-slides] Quota check error:", quotaError);
      return new Response(JSON.stringify({ error: "Failed to check quota" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const quota = quotaData as unknown as { can_generate?: boolean; plan_type?: string };
    if (!quota?.can_generate && quota?.plan_type !== "enterprise") {
      return new Response(JSON.stringify({ error: "Credit limit reached. Please upgrade your plan." }), {
        status: 402,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const DEEPSEEK_API_KEY = Deno.env.get("DEEPSEEK_API_KEY");
    if (!DEEPSEEK_API_KEY) {
      throw new Error("DEEPSEEK_API_KEY is not configured");
    }

    const PIXABAY_API_KEY = Deno.env.get("PIXABAY_API_KEY");
    const hasPixabay = !!PIXABAY_API_KEY;

    const { prompt, slideCount, style, includeImages = true }: SlideRequest = await req.json();

    console.log(`[generate-slides] user=${user.id} slides=${slideCount}`);

    const systemPrompt = `You are an expert academic slide content creator specializing in educational presentations for SlideShare, Scribd, Chegg, and CourseHero audiences.

Create exactly ${slideCount} slides for a ${style} presentation.

**AUDIENCE:**
- Students, researchers, and professionals
- Expect structured, informative, academic-style content
- Value clarity, depth, and practical understanding

**CONTENT RULES:**
- Use formal, objective language (no slang, emojis, or casual tone)
- Bullet points: 8-15 words each, academic tone but accessible
- Provide definitions, explanations, and key insights where applicable
- Content arrays must NEVER be empty or null for content/two-column/image slides

Return ONLY a valid JSON array of slide objects. Each slide must have:
- "type": one of "title", "content", "two-column", "image", "quote", "closing"
- "title": the main heading (string, max 10 words)
- "subtitle": optional subtitle for title/closing slides (string or null)
- "content": array of 3-5 bullet points (REQUIRED for content/image slides, null for others)
- "leftColumn": array of 2-4 points (REQUIRED for two-column slides, null for others)
- "rightColumn": array of 2-4 points (REQUIRED for two-column slides, null for others)
- "quoteAuthor": author name (REQUIRED for quote slides, null for others)
- "imageKeywords": 3 specific academic keywords for finding a relevant image (string)
- "imageUrl": null

**CRITICAL VALIDATION RULES:**
- For type "content" or "image": content array MUST have 3-5 items. NEVER null or empty.
- For type "two-column": leftColumn AND rightColumn MUST each have 2-4 items. NEVER null or empty.
- For type "quote": quoteAuthor is REQUIRED, title contains the quote text
- For type "title" or "closing": content can be null, subtitle is encouraged

**ACADEMIC SLIDE FLOW:**
1. First slide MUST be type "title" with topic + context
2. Content slides: Definition → Explanation → Key insights
3. Include 1-2 "two-column" slides for compare/contrast
4. Include 1 "image" slide for visual break
5. Last slide MUST be type "closing" with takeaways

IMPORTANT: Return ONLY the JSON array, no markdown, no explanation, no code blocks.`;

    const response = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Create an academic presentation about: ${prompt}` },
        ],
        temperature: 0.7,
        max_tokens: 4000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[generate-slides] DeepSeek API error:", response.status, errorText);

      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      throw new Error(`DeepSeek API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("No content received from DeepSeek API");
    }

    let slides;
    try {
      let cleanContent = content.trim();
      if (cleanContent.startsWith("```json")) cleanContent = cleanContent.slice(7);
      else if (cleanContent.startsWith("```")) cleanContent = cleanContent.slice(3);
      if (cleanContent.endsWith("```")) cleanContent = cleanContent.slice(0, -3);
      cleanContent = cleanContent.trim();

      slides = JSON.parse(cleanContent);
    } catch (parseError) {
      console.error("[generate-slides] Failed to parse AI response:", parseError);
      throw new Error("Failed to parse slide content. Please try again.");
    }

    const slidesWithIds = await Promise.all(
      slides.map(async (slide: any, index: number) => {
        // Validate slide content
        let validatedSlide = validateSlideContent(slide);
        
        const slideWithId = {
          ...validatedSlide,
          id: `slide_${Date.now()}_${index}`,
          imageUrl: null as string | null,
        };

        if (hasPixabay && includeImages && PIXABAY_API_KEY) {
          const typesWithImages = ["image", "title", "closing", "content", "two-column"];
          if (typesWithImages.includes(slideWithId.type)) {
            const searchQuery = slide.imageKeywords || slideWithId.title || prompt;
            const imageUrl = await searchPixabayImage(searchQuery, PIXABAY_API_KEY);
            if (imageUrl) slideWithId.imageUrl = imageUrl;
          }
        }

        delete slideWithId.imageKeywords;
        
        console.log(`[generate-slides] Slide ${index + 1}: type=${slideWithId.type}, content=${slideWithId.content?.length || 0} items`);
        
        return slideWithId;
      }),
    );

    // Deduct credit ONLY after successful generation
    const { data: deductData, error: deductError } = await supabaseAdmin.rpc("deduct_user_credit", {
      user_id: user.id,
    });

    if (deductError) {
      console.error("[generate-slides] Credit deduction error:", deductError);
      return new Response(JSON.stringify({ error: "Failed to deduct credit" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const deductResult = deductData as unknown as { success?: boolean; message?: string };
    if (!deductResult?.success) {
      return new Response(
        JSON.stringify({ error: deductResult?.message || "Credit limit reached. Please upgrade your plan." }),
        {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    return new Response(JSON.stringify({ slides: slidesWithIds }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("[generate-slides] Error:", error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Unknown error occurred",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
