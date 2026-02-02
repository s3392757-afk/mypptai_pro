import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface SearchRequest {
  query: string;
  page?: number;
  perPage?: number;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const PIXABAY_API_KEY = Deno.env.get('PIXABAY_API_KEY');
    if (!PIXABAY_API_KEY) {
      throw new Error('PIXABAY_API_KEY is not configured');
    }

    const { query, page = 1, perPage = 12 }: SearchRequest = await req.json();

    if (!query || query.trim().length === 0) {
      return new Response(JSON.stringify({ images: [], total: 0 }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const cleanQuery = query.trim().replace(/[^\w\s]/g, '');
    const url = `https://pixabay.com/api/?key=${PIXABAY_API_KEY}&q=${encodeURIComponent(cleanQuery)}&image_type=photo&orientation=horizontal&per_page=${perPage}&page=${page}&safesearch=true`;

    console.log(`Searching Pixabay for: ${cleanQuery}, page: ${page}`);

    const response = await fetch(url);

    if (!response.ok) {
      console.error('Pixabay API error:', response.status);
      throw new Error('Failed to search images');
    }

    const data = await response.json();

    const images = data.hits?.map((hit: any) => ({
      id: hit.id,
      thumbnail: hit.webformatURL,
      url: hit.largeImageURL,
      tags: hit.tags,
      user: hit.user,
    })) || [];

    return new Response(JSON.stringify({ 
      images, 
      total: data.totalHits || 0,
      page,
      perPage,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in search-images function:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error occurred' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
