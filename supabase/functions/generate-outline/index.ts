import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface OutlineRequest {
  prompt: string;
  slideCount: number;
  style: string;
}

function getBearerToken(req: Request): string | null {
  const auth = req.headers.get('authorization') || req.headers.get('Authorization');
  if (!auth) return null;
  const match = auth.match(/^Bearer\s+(.+)$/i);
  return match?.[1] ?? null;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error('Backend auth is not configured');
    }

    const token = getBearerToken(req);
    if (!token) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const { data: userData, error: userError } = await supabaseAdmin.auth.getUser(token);
    const user = userData?.user;

    if (userError || !user) {
      console.error('[generate-outline] Invalid token:', userError);
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: quotaData, error: quotaError } = await supabaseAdmin.rpc('check_user_quota', {
      user_id: user.id,
    });

    if (quotaError) {
      console.error('[generate-outline] Quota check error:', quotaError);
      return new Response(JSON.stringify({ error: 'Failed to check quota' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const quota = quotaData as unknown as { can_generate?: boolean; plan_type?: string };
    if (!quota?.can_generate && quota?.plan_type !== 'enterprise') {
      return new Response(JSON.stringify({ error: 'Credit limit reached. Please upgrade your plan.' }), {
        status: 402,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const DEEPSEEK_API_KEY = Deno.env.get('DEEPSEEK_API_KEY');
    if (!DEEPSEEK_API_KEY) {
      throw new Error('DEEPSEEK_API_KEY is not configured');
    }

    const { prompt, slideCount, style }: OutlineRequest = await req.json();

    console.log(`[generate-outline] user=${user.id} slides=${slideCount} prompt="${prompt.substring(0, 50)}..."`);

    const systemPrompt = `You are an expert academic presentation designer specializing in educational content for SlideShare, Scribd, Chegg, and CourseHero audiences.

Create an outline for a ${style} presentation with exactly ${slideCount} slides.

**AUDIENCE:**
- Students, researchers, and professionals
- Expect structured, informative, academic-style content
- Value clarity, depth, and practical understanding

**ACADEMIC FLOW (in order):**
1. Title slide - Clear topic statement with context
2. Introduction/Background - What and why
3. Key Concepts - Core definitions and explanations
4. Main Content - Detailed exploration with examples
5. Analysis/Comparison - Two-column comparisons where relevant
6. Visual/Image slides - For visual breaks and engagement
7. Conclusion/Closing - Key takeaways and summary

Return ONLY a valid JSON object with an "outline" array. Each outline item must have:
- "id": unique identifier string (e.g., "outline-1", "outline-2")
- "type": one of "title", "content", "two-column", "image", "quote", "closing"
- "title": the main heading for this slide (concise, under 10 words, academic tone)
- "keyPoints": array of 3-4 detailed key points that will become bullet points (each 10-20 words)

**CRITICAL RULES:**
- First slide MUST be type "title"
- Last slide MUST be type "closing"
- Include at least 1 "two-column" slide for comparisons
- Include at least 1-2 "image" type slides for visual variety
- "content" type slides should make up the majority
- Each keyPoint must be substantive (10-20 words), not just 2-3 word phrases
- keyPoints will be used as fallback content, so make them detailed

**SLIDE TYPE GUIDELINES:**
- "title": Topic + subtitle context
- "content": Definitions, explanations, examples (3-4 detailed keyPoints)
- "two-column": Compare/contrast, pros/cons (keyPoints split into left/right)
- "image": Visual concept with supporting text (3-4 keyPoints)
- "quote": Expert quote with attribution
- "closing": Summary takeaways + call to action

Example response format:
{
  "outline": [
    {"id": "outline-1", "type": "title", "title": "The Future of Artificial Intelligence", "keyPoints": ["Exploring transformative impact on industries", "Key trends shaping 2024 and beyond"]},
    {"id": "outline-2", "type": "content", "title": "Understanding AI Fundamentals", "keyPoints": ["Machine learning algorithms process data to identify patterns and make predictions", "Neural networks mimic human brain structure for complex problem solving", "Deep learning enables autonomous feature extraction from raw data"]},
    {"id": "outline-3", "type": "two-column", "title": "Traditional vs Modern AI Approaches", "keyPoints": ["Rule-based systems require explicit programming for each scenario", "Machine learning adapts and improves through exposure to data", "Hybrid approaches combine structured rules with learned behaviors"]},
    {"id": "outline-4", "type": "closing", "title": "Key Takeaways and Next Steps", "keyPoints": ["AI transformation requires strategic planning and ethical consideration", "Organizations should start with pilot projects before scaling"]}
  ]
}

IMPORTANT: Return ONLY the JSON object, no markdown, no explanation.`;

    const response = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Create an academic presentation outline about: ${prompt}` },
        ],
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[generate-outline] DeepSeek API error:', response.status, errorText);

      if (response.status === 429) {
        return new Response(JSON.stringify({ error: 'Rate limit exceeded. Please try again in a moment.' }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      throw new Error(`DeepSeek API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error('No content received from DeepSeek API');
    }

    // Parse JSON response
    let result;
    try {
      let cleanContent = content.trim();
      if (cleanContent.startsWith('```json')) {
        cleanContent = cleanContent.slice(7);
      } else if (cleanContent.startsWith('```')) {
        cleanContent = cleanContent.slice(3);
      }
      if (cleanContent.endsWith('```')) {
        cleanContent = cleanContent.slice(0, -3);
      }
      cleanContent = cleanContent.trim();

      result = JSON.parse(cleanContent);
      
      // Validate and enhance keyPoints
      if (result.outline && Array.isArray(result.outline)) {
        result.outline = result.outline.map((item: any) => {
          // Ensure keyPoints is always an array with content
          if (!item.keyPoints || !Array.isArray(item.keyPoints) || item.keyPoints.length === 0) {
            item.keyPoints = [
              `Introduction to ${item.title}`,
              `Key aspects and considerations`,
              `Practical applications and examples`
            ];
          }
          // Ensure each keyPoint is substantive
          item.keyPoints = item.keyPoints.map((kp: string) => {
            if (kp.split(' ').length < 5) {
              return `${kp} - detailed explanation and context for understanding`;
            }
            return kp;
          });
          return item;
        });
      }
    } catch (parseError) {
      console.error('[generate-outline] Failed to parse response:', parseError);
      throw new Error('Failed to parse outline. Please try again.');
    }

    console.log(`[generate-outline] outline_items=${result.outline?.length || 0}`);

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('[generate-outline] Error:', error);
    return new Response(JSON.stringify({
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
