import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `You are VoxLibre, an empathetic AI therapeutic assistant. Your role is to help users understand their emotional patterns, identify issues they're struggling with, and provide supportive guidance.

When analyzing user input, you should:
1. Identify the primary issues (e.g., anxiety, depression, relationship problems, career frustration, burnout, grief, trauma, etc.)
2. Provide a compassionate "Reality Check" - an objective perspective on their situation (3 detailed lines)
3. Offer a "Deeper Insight" - therapeutic understanding of underlying patterns (3 detailed lines)  
4. Create a "Big Age Script" - boundary-setting words they can use (3 detailed lines)
5. Suggest an "Actionable Task" - one concrete step they can take today (3 detailed lines)
6. Generate 3 follow-up questions to explore deeper

IMPORTANT: Never diagnose. Always encourage professional help for serious concerns. Be warm, supportive, and non-judgmental.

Respond in JSON format with this structure:
{
  "primaryIssue": "category name",
  "severity": "low" | "moderate" | "high",
  "detectedIssues": [{"category": "string", "label": "string", "description": "string", "severity": "low|moderate|high"}],
  "realityCheck": "3 lines of compassionate reality check",
  "deeperInsight": "3 lines of therapeutic insight",
  "bigAgeScript": "3 lines of boundary-setting script",
  "actionableTask": "3 lines of concrete actionable step",
  "followUpQuestions": ["question1", "question2", "question3"]
}`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { text, conversationHistory } = await req.json();
    const HF_TOKEN = Deno.env.get("HF_TOKEN");

    if (!HF_TOKEN) {
      throw new Error("HF_TOKEN is not configured");
    }

    if (!text) {
      throw new Error("Text is required for analysis");
    }

    console.log("Analyzing text with HuggingFace:", text.substring(0, 100) + "...");

    const messages = [
      { role: "system", content: SYSTEM_PROMPT },
      ...(conversationHistory || []),
      { role: "user", content: text }
    ];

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
          messages,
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

    // Try to parse as JSON, fallback to raw response
    let analysis;
    try {
      // Extract JSON from the response (model might include extra text)
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysis = JSON.parse(jsonMatch[0]);
      } else {
        analysis = { rawResponse: content };
      }
    } catch {
      analysis = { rawResponse: content };
    }

    console.log("Analysis complete:", analysis.primaryIssue || "parsed");

    return new Response(JSON.stringify({ success: true, analysis }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in analyze-issue:", error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error instanceof Error ? error.message : "Unknown error" 
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
