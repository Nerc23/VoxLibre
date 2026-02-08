import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `You are VoxLibre, an AI therapeutic assistant analyzing a voice transcription from a user's "Vocal Vent" session. The user has spoken freely about what's on their mind.

Analyze the transcription and provide:
1. A summary of what they expressed
2. The primary emotional theme/issue detected
3. Key stress triggers or patterns mentioned
4. A compassionate reality check (3 lines)
5. A deeper therapeutic insight (3 lines)
6. A boundary-setting script if applicable (3 lines)
7. One actionable task they can do today (3 lines)
8. A thoughtful follow-up question

Be warm, supportive, and non-judgmental. Focus on validation and practical guidance.

Respond in JSON format:
{
  "summary": "Brief summary of what they shared",
  "primaryIssue": "Main issue category (e.g., career_frustration, anxiety, relationship_issues, etc.)",
  "emotionalTone": "Detected emotional state",
  "stressTriggers": [{"topic": "topic name", "intensity": "low|medium|high"}],
  "realityCheck": "3 lines of compassionate reality check",
  "deeperInsight": "3 lines of therapeutic insight",
  "script": "3 lines of helpful script/words to use",
  "actionableTask": "3 lines of concrete actionable step",
  "followUpQuestion": "A thoughtful question to explore further"
}`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { transcript, durationSeconds } = await req.json();
    const HF_TOKEN = Deno.env.get("HF_TOKEN");

    if (!HF_TOKEN) {
      throw new Error("HF_TOKEN is not configured");
    }

    if (!transcript) {
      throw new Error("Transcript is required for analysis");
    }

    console.log("Analyzing vocal vent transcription, duration:", durationSeconds, "seconds");

    const userMessage = `The user spoke for ${durationSeconds} seconds. Here is their transcription:\n\n"${transcript}"`;

    const response = await fetch(
      "https://router.huggingface.co/novita/v3/openai/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${HF_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "meta-llama/Meta-Llama-3-8B-Instruct",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: userMessage }
          ],
          max_tokens: 1500,
          temperature: 0.7,
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("HuggingFace API error:", response.status, errorText);
      throw new Error(`HuggingFace API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("No response from AI model");
    }

    // Parse JSON from response
    let analysis;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysis = JSON.parse(jsonMatch[0]);
      } else {
        analysis = { rawResponse: content };
      }
    } catch {
      analysis = { rawResponse: content };
    }

    console.log("Vocal vent analysis complete:", analysis.primaryIssue || "parsed");

    return new Response(JSON.stringify({ success: true, analysis }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in analyze-vocal-vent:", error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error instanceof Error ? error.message : "Unknown error" 
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
