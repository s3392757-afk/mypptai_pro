import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ImproveRequest {
  content: string;
  type: 'professional' | 'engaging' | 'simplify' | 'expand' | 'title';
  context?: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { content, type, context } = await req.json() as ImproveRequest;
    
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    const prompts: Record<string, string> = {
      professional: `Rewrite this text to be more professional and polished while keeping the same meaning. Keep it concise:

"${content}"

Return only the improved text, no explanations.`,
      engaging: `Rewrite this text to be more engaging and compelling while keeping the same meaning. Use active voice and impactful words:

"${content}"

Return only the improved text, no explanations.`,
      simplify: `Simplify this text to be clearer and easier to understand. Remove jargon and use simpler words:

"${content}"

Return only the improved text, no explanations.`,
      expand: `Expand this bullet point or idea with more detail and context. Add 1-2 supporting points:

"${content}"
${context ? `Context: ${context}` : ''}

Return the expanded content as 2-3 bullet points, one per line starting with "• ".`,
      title: `Generate 3 alternative titles for this slide. Make them concise, impactful, and varied in style:

Current title: "${content}"
${context ? `Slide context: ${context}` : ''}

Return only the 3 alternative titles, one per line, numbered 1-3.`,
    };

    const systemPrompt = `You are an expert presentation content writer. Your job is to improve slide content to be more impactful and professional. Keep responses concise and focused.`;

    console.log(`Improving content with type: ${type}`);

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompts[type] }
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI gateway error:', response.status, errorText);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: 'AI credits exhausted. Please add more credits.' }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const improvedContent = data.choices?.[0]?.message?.content || content;

    console.log('Content improved successfully');

    return new Response(JSON.stringify({ 
      improved: improvedContent.trim(),
      type 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error improving content:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Failed to improve content' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
