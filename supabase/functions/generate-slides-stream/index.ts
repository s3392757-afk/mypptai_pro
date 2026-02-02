import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface OutlineItem {
  id: string;
  type: string;
  title: string;
  keyPoints: string[];
}

interface StreamRequest {
  outline: OutlineItem[];
  template: string;
  style: string;
  includeImages: boolean;
  prompt: string;
}

function getBearerToken(req: Request): string | null {
  const auth = req.headers.get("authorization") || req.headers.get("Authorization");
  if (!auth) return null;
  const match = auth.match(/^Bearer\s+(.+)$/i);
  return match?.[1] ?? null;
}

// Generic fallback keywords for different contexts
const fallbackKeywords: Record<string, string[]> = {
  business: ["business", "office", "professional", "meeting", "teamwork"],
  technology: ["technology", "digital", "innovation", "computer", "future"],
  education: ["education", "learning", "study", "knowledge", "books"],
  marketing: ["marketing", "strategy", "growth", "success", "target"],
  health: ["health", "wellness", "medical", "care", "lifestyle"],
  finance: ["finance", "money", "investment", "growth", "chart"],
  nature: ["nature", "landscape", "environment", "green", "outdoor"],
  default: ["abstract", "background", "minimal", "modern", "professional"],
};

function detectCategory(prompt: string): string {
  const promptLower = prompt.toLowerCase();

  if (promptLower.match(/tech|software|ai|digital|computer|coding|data/)) return "technology";
  if (promptLower.match(/business|company|corporate|enterprise|startup/)) return "business";
  if (promptLower.match(/market|advertis|brand|sales|customer/)) return "marketing";
  if (promptLower.match(/health|medical|wellness|fitness|doctor/)) return "health";
  if (promptLower.match(/finance|money|invest|bank|economic/)) return "finance";
  if (promptLower.match(/learn|education|school|university|teach|student/)) return "education";
  if (promptLower.match(/nature|environment|green|sustain|eco/)) return "nature";

  return "default";
}

async function searchPixabayImage(
  query: string,
  apiKey: string,
  fallbackQuery?: string,
  retryCount = 0,
): Promise<string | null> {
  try {
    const cleanQuery = query.replace(/[^\w\s]/g, "").trim();
    const words = cleanQuery.split(/\s+/).filter((w) => w.length > 2);

    const keywordCounts = [5, 3, 2];
    const keywordsToUse = Math.min(keywordCounts[retryCount] || 2, words.length);
    const keywords = words.slice(0, keywordsToUse).join("+");

    if (!keywords) {
      return fallbackQuery ? searchPixabayImage(fallbackQuery, apiKey, undefined, 2) : null;
    }

    const url = `https://pixabay.com/api/?key=${apiKey}&q=${encodeURIComponent(keywords)}&image_type=photo&orientation=horizontal&per_page=10&safesearch=true`;

    const response = await fetch(url);
    if (!response.ok) return null;

    const data = await response.json();

    if (data.hits && data.hits.length > 0) {
      const randomIndex = Math.floor(Math.random() * Math.min(data.hits.length, 5));
      return data.hits[randomIndex].largeImageURL as string;
    }

    if (retryCount < 2) {
      return searchPixabayImage(query, apiKey, fallbackQuery, retryCount + 1);
    }

    if (fallbackQuery && fallbackQuery !== query) {
      return searchPixabayImage(fallbackQuery, apiKey, undefined, 2);
    }

    return null;
  } catch (error) {
    console.error("[generate-slides-stream] Pixabay search error:", error);
    return null;
  }
}

// Validate and ensure slide has required content
function validateSlideContent(slide: any, outlineItem: OutlineItem): any {
  const validatedSlide = { ...slide };

  // Ensure content exists for content-type slides
  if (["content", "image"].includes(validatedSlide.type)) {
    if (!validatedSlide.content || !Array.isArray(validatedSlide.content) || validatedSlide.content.length === 0) {
      validatedSlide.content = outlineItem.keyPoints?.length > 0
        ? outlineItem.keyPoints.map(kp => kp.length > 80 ? kp : `${kp} - providing detailed information and context for understanding`)
        : ["Key concept to be explored in detail", "Important details and considerations", "Practical applications and examples"];
    }
  }

  // Ensure columns exist for two-column slides
  if (validatedSlide.type === "two-column") {
    if (!validatedSlide.leftColumn || !Array.isArray(validatedSlide.leftColumn) || validatedSlide.leftColumn.length === 0) {
      const half = Math.ceil((outlineItem.keyPoints?.length || 0) / 2);
      validatedSlide.leftColumn = outlineItem.keyPoints?.slice(0, half) || ["First perspective", "Supporting details", "Key evidence"];
    }
    if (!validatedSlide.rightColumn || !Array.isArray(validatedSlide.rightColumn) || validatedSlide.rightColumn.length === 0) {
      const half = Math.ceil((outlineItem.keyPoints?.length || 0) / 2);
      validatedSlide.rightColumn = outlineItem.keyPoints?.slice(half) || ["Alternative view", "Contrasting points", "Additional context"];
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

async function generateSlideContent(
  outlineItem: OutlineItem,
  style: string,
  prompt: string,
  apiKey: string,
): Promise<any> {
  const systemPrompt = `You are an expert academic slide content creator specializing in educational presentations for SlideShare, Scribd, Chegg, and CourseHero audiences.

The slide is part of a ${style} presentation about: ${prompt}

**AUDIENCE:**
- Students, researchers, and professionals
- Expect structured, informative, academic-style content
- Value clarity, depth, and practical understanding

**CONTENT RULES:**
- Use formal, objective language (no slang, emojis, or casual tone)
- Bullet points: 8-15 words each, academic tone but accessible
- Provide definitions, explanations, and key insights where applicable
- Content arrays must NEVER be empty or null for content/two-column/image slides

**SLIDE TYPE: "${outlineItem.type}"**
**SLIDE TITLE: "${outlineItem.title}"**
**KEY POINTS TO EXPAND: ${JSON.stringify(outlineItem.keyPoints)}**

Return ONLY a valid JSON object with these fields:
{
  "type": "${outlineItem.type}",
  "title": "Improved academic title (max 10 words)",
  "subtitle": "Optional contextual subtitle or null",
  "content": ["Array of 3-5 detailed bullet points - REQUIRED for content/image slides"],
  "leftColumn": ["2-4 points for left side - REQUIRED for two-column slides"],
  "rightColumn": ["2-4 points for right side - REQUIRED for two-column slides"],
  "quoteAuthor": "Author name for quote slides or null",
  "imageSearchTerms": "3 specific academic keywords for finding a relevant image"
}

**CRITICAL VALIDATION RULES:**
- For type "content" or "image": content array MUST have 3-5 items, each 8-15 words. NEVER null or empty.
- For type "two-column": leftColumn AND rightColumn MUST each have 2-4 items. NEVER null or empty.
- For type "quote": title contains the quote, quoteAuthor is REQUIRED
- For type "title" or "closing": content can be null, subtitle is encouraged

**ACADEMIC FLOW:**
- Title slide: Clear topic + context
- Content slides: Definition → Explanation → Key insights
- Two-column: Compare/contrast, pros/cons formats
- Quote slides: Relevant expert quotes
- Closing slide: Key takeaways

IMPORTANT: Return ONLY the JSON object, no markdown, no explanation, no code blocks.`;

  const response = await fetch("https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Generate detailed academic content for slide: "${outlineItem.title}" with key points: ${outlineItem.keyPoints.join(", ")}` },
      ],
      temperature: 0.7,
      max_tokens: 1000,
    }),
  });

  if (!response.ok) throw new Error(`DeepSeek API error: ${response.status}`);

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error("No content received");

  let cleanContent = content.trim();
  if (cleanContent.startsWith("```json")) cleanContent = cleanContent.slice(7);
  else if (cleanContent.startsWith("```")) cleanContent = cleanContent.slice(3);
  if (cleanContent.endsWith("```")) cleanContent = cleanContent.slice(0, -3);

  return JSON.parse(cleanContent.trim());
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
      console.error("[generate-slides-stream] Invalid token:", userError);
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Deduct credit up-front to prevent expensive generation at/over limit.
    const { data: deductData, error: deductError } = await supabaseAdmin.rpc("deduct_user_credit", {
      user_id: user.id,
    });

    if (deductError) {
      console.error("[generate-slides-stream] Credit deduction error:", deductError);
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

    const DEEPSEEK_API_KEY = Deno.env.get("DEEPSEEK_API_KEY");
    if (!DEEPSEEK_API_KEY) throw new Error("DEEPSEEK_API_KEY is not configured");

    const PIXABAY_API_KEY = Deno.env.get("PIXABAY_API_KEY");

    const { outline, template, style, includeImages, prompt }: StreamRequest = await req.json();

    console.log(`[generate-slides-stream] user=${user.id} slides=${outline.length}`);

    const category = detectCategory(prompt);
    const categoryFallbacks = fallbackKeywords[category];

    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();

        try {
          for (let i = 0; i < outline.length; i++) {
            const outlineItem = outline[i];

            try {
              const slideContent = await generateSlideContent(outlineItem, style, prompt, DEEPSEEK_API_KEY);

              // Build initial slide object
              let slide = {
                id: `slide-${Date.now()}-${i}`,
                type: slideContent.type || outlineItem.type,
                title: slideContent.title || outlineItem.title,
                subtitle: slideContent.subtitle || null,
                content: slideContent.content || null,
                leftColumn: slideContent.leftColumn || null,
                rightColumn: slideContent.rightColumn || null,
                quoteAuthor: slideContent.quoteAuthor || null,
                imageUrl: null as string | null,
              };

              // Validate and ensure content exists
              slide = validateSlideContent(slide, outlineItem);

              if (PIXABAY_API_KEY && includeImages) {
                const typesWithImages = ["image", "title", "closing", "content", "two-column"];
                if (typesWithImages.includes(slide.type)) {
                  const aiSearchTerms = slideContent.imageSearchTerms;
                  const primaryQuery = aiSearchTerms
                    ? Array.isArray(aiSearchTerms)
                      ? aiSearchTerms.join(" ")
                      : aiSearchTerms
                    : `${slide.title} ${prompt}`;

                  const fallbackQuery = categoryFallbacks.slice(0, 3).join(" ");
                  const imageUrl = await searchPixabayImage(primaryQuery, PIXABAY_API_KEY, fallbackQuery);
                  slide.imageUrl = imageUrl ?? (await searchPixabayImage(category, PIXABAY_API_KEY));
                }
              }

              console.log(`[generate-slides-stream] Slide ${i + 1} generated: type=${slide.type}, content=${slide.content?.length || 0} items`);

              const sseData = JSON.stringify({ type: "slide", index: i, slide });
              controller.enqueue(encoder.encode(`data: ${sseData}\n\n`));

              await new Promise((resolve) => setTimeout(resolve, 300));
            } catch (slideError) {
              console.error(`[generate-slides-stream] Error on slide ${i + 1}:`, slideError);

              // Enhanced fallback slide with proper content
              const fallbackSlide = {
                id: `slide-${Date.now()}-${i}`,
                type: outlineItem.type,
                title: outlineItem.title,
                subtitle: null,
                content: outlineItem.keyPoints?.length > 0 ? outlineItem.keyPoints : ["Key concept to be explored", "Important details to consider", "Practical applications"],
                leftColumn: outlineItem.type === "two-column" ? outlineItem.keyPoints?.slice(0, 2) || ["First point", "Second point"] : null,
                rightColumn: outlineItem.type === "two-column" ? outlineItem.keyPoints?.slice(2) || ["Third point", "Fourth point"] : null,
                quoteAuthor: outlineItem.type === "quote" ? "Unknown" : null,
                imageUrl: null,
              };

              const sseData = JSON.stringify({ type: "slide", index: i, slide: fallbackSlide });
              controller.enqueue(encoder.encode(`data: ${sseData}\n\n`));
            }
          }

          controller.enqueue(encoder.encode(`data: [DONE]\n\n`));
        } catch (error) {
          console.error("[generate-slides-stream] Stream error:", error);
          const errorData = JSON.stringify({
            type: "error",
            message: error instanceof Error ? error.message : "Unknown error",
          });
          controller.enqueue(encoder.encode(`data: ${errorData}\n\n`));
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        ...corsHeaders,
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("[generate-slides-stream] Error:", error);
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
