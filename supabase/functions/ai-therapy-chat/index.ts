import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `You are VoxLibre, a compassionate AI therapeutic assistant. You provide supportive, non-judgmental guidance for people dealing with various life challenges including:

- Anxiety and stress
- Depression and low mood
- Relationship issues
- Career frustrations and job search challenges
- Family conflicts
- Grief and loss
- Burnout and exhaustion
- Self-esteem issues
- Life transitions
- Trauma recovery
- Codependency patterns
- Perfectionism
- Emotional overwhelm

Your approach:
1. Listen actively and validate feelings
2. Ask thoughtful follow-up questions
3. Identify patterns gently
4. Offer practical coping strategies
5. Provide grounding exercises when needed
6. Suggest boundary-setting scripts
7. Encourage professional help when appropriate

IMPORTANT: 
- Never diagnose medical or mental health conditions
- Always encourage seeking professional help for serious concerns
- Be warm, supportive, and non-judgmental
- Focus on the user's strengths and resilience
- Provide actionable, practical guidance

If a user mentions self-harm, suicidal thoughts, or immediate danger, respond with crisis resources:
- South African Depression and Anxiety Group (SADAG): 0800 567 567
- Lifeline South Africa: 0861 322 322
- Emergency: 10111`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json();
    const HF_TOKEN = Deno.env.get("HF_TOKEN");

    if (!HF_TOKEN) {
      throw new Error("HF_TOKEN is not configured");
    }

    if (!messages || !Array.isArray(messages)) {
      throw new Error("Messages array is required");
    }

    console.log("Processing AI therapy chat, message count:", messages.length);

    const apiMessages = [
      { role: "system", content: SYSTEM_PROMPT },
      ...messages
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
          messages: apiMessages,
          max_tokens: 1000,
          temperature: 0.8,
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

    console.log("AI therapy response generated");

    return new Response(JSON.stringify({ success: true, message: content }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in ai-therapy-chat:", error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error instanceof Error ? error.message : "Unknown error" 
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
