/**
 * Health Check Edge Function
 * 
 * Simple endpoint to verify the backend is running.
 * Returns { "status": "ok" } with timestamp.
 */

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const response = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'bharathiar-results-analytics',
    version: '1.0.0',
  };

  return new Response(JSON.stringify(response), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
});
