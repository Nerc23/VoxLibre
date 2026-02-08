import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { content } = await req.json();
    const GOOGLE_API_KEY = Deno.env.get("GOOGLE_GEMINI_API_KEY");

    if (!GOOGLE_API_KEY) {
      throw new Error("GOOGLE_GEMINI_API_KEY is not configured");
    }

    if (!content) {
      throw new Error("Content is required for analysis");
    }

    console.log("Analyzing journal entry with Google Gemini...");

    const prompt = `You are a compassionate therapeutic AI assistant analyzing a journal entry. 

Analyze this journal entry and provide:
1. Identified emotional themes and patterns
2. A supportive insight about what the person might be processing
3. One gentle, actionable suggestion for self-care

Be warm, non-judgmental, and supportive. Do not diagnose. Encourage professional help if concerning patterns emerge.

Journal Entry:
${content}

Respond in JSON format:
{
  "themes": ["theme1", "theme2"],
  "insight": "Supportive therapeutic insight (2-3 sentences)",
  "suggestion": "One actionable self-care suggestion"
}`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GOOGLE_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 500,
          },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Google API error:", response.status, errorText);
      throw new Error(`Google API error: ${response.status}`);
    }

    const data = await response.json();
    const textContent = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!textContent) {
      throw new Error("No response from Google API");
    }

    // Parse JSON from response
    let analysis;
    try {
      const jsonMatch = textContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysis = JSON.parse(jsonMatch[0]);
      } else {
        analysis = { 
          themes: ["reflection"], 
          insight: textContent.substring(0, 200), 
          suggestion: "Continue journaling regularly" 
        };
      }
    } catch {
      analysis = { 
        themes: ["personal growth"], 
        insight: textContent.substring(0, 200), 
        suggestion: "Take a moment to acknowledge your feelings" 
      };
    }

    console.log("Journal analysis complete");

    return new Response(JSON.stringify({ success: true, analysis }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in analyze-journal:", error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error instanceof Error ? error.message : "Unknown error" 
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
