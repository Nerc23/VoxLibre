import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { detectDirectCrisis, crisisNotice, logSafetyEvent } from "../_shared/crisis.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const JOURNAL_ANALYSIS_PROMPT = `You are VoxLibre, a clinical-grade AI therapeutic assistant analyzing a journal entry. Apply the Universal Clinical Framework (CBT, DBT, ACT) to provide insightful analysis.

## ANALYSIS REQUIREMENTS

1. Identify the actual issues described - health anxiety is NOT grief, job stress is NOT trauma.
2. Provide warm but substantive analysis - no generic "your feelings are valid" without specific insight.
3. Each re-analysis should provide a FRESH perspective with different framing.
4. SAFETY: If the entry contains suicidal thoughts, self-harm, or intent to harm others, prioritize safety and include the crisis resources (SADAG 0800 567 567, SADAG WhatsApp 076 882 2775, Lifeline South Africa 0861 322 322, GBV Command Centre 0800 428 428) in the insight.
5. NEVER state a clinical diagnosis and NEVER give medication or dosage advice.
6. NEVER validate harmful beliefs (e.g. "I deserve to be hurt") — acknowledge the feeling underneath, then firmly reality-check the belief itself.

## CLINICAL CATEGORIES
Health Anxiety, Generalized Anxiety, Depression, Relationship Issues, Family Conflict, Career Frustration, Burnout, Grief/Loss, Self-Esteem, Codependency, Perfectionism, Trauma, Emotional Regulation, Loneliness, and more.

## RESPONSE FORMAT (JSON)
{
  "issues": [{"category": "category_name", "label": "Human-readable label", "description": "How this shows in their entry", "severity": "low|moderate|high"}],
  "insight": "3-4 sentences of specific psychological insight about what they wrote. Explain the underlying pattern and why it matters.",
  "task": "2-3 sentences - one concrete, actionable self-care step they can take today with clear instructions."
}

IMPORTANT: Return ONLY the JSON object. Be specific to their entry content, never generic.`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { content } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    if (!content) {
      throw new Error("Content is required for analysis");
    }

    // ---- Tier 1 crisis pre-filter: safety before any analysis ----
    const direct = detectDirectCrisis(content);
    if (direct.detected) {
      console.log("Crisis detected in journal entry:", direct.riskType);
      await logSafetyEvent(req, "journal", direct.riskType, "regex", content);
      return new Response(JSON.stringify({
        success: true,
        crisis: true,
        riskType: direct.riskType,
        analysis: {
          issues: [{ category: "crisis_safety", label: "Crisis / Safety Concern", description: "Your entry mentions something that needs immediate human support.", severity: "high" }],
          insight: crisisNotice(),
          task: "Your only step right now: contact SADAG on 0800 567 567 (24h, free) or WhatsApp 076 882 2775. If you're in immediate danger, call 10111 or go to your nearest hospital emergency room.",
        },
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    console.log("Analyzing journal entry with Lovable AI...");

    const response = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            { role: "system", content: JOURNAL_ANALYSIS_PROMPT },
            { role: "user", content: `Analyze this journal entry and return ONLY valid JSON:\n\n"${content}"` }
          ],
          max_tokens: 1000,
          temperature: 0.7,
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Lovable AI API error:", response.status, errorText);
      throw new Error(`AI API error: ${response.status}`);
    }

    const data = await response.json();
    const textContent = data.choices?.[0]?.message?.content;

    if (!textContent) {
      throw new Error("No response from AI");
    }

    // Parse JSON from response
    let analysis;
    try {
      const jsonMatch = textContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysis = JSON.parse(jsonMatch[0]);
      } else {
        analysis = { 
          issues: [{ category: "general", label: "Processing", description: "Reflecting on personal experiences", severity: "low" }],
          insight: textContent.substring(0, 300), 
          task: "Continue journaling regularly to build self-awareness." 
        };
      }
    } catch {
      analysis = { 
        issues: [{ category: "general", label: "Reflection", description: "Personal growth journey", severity: "low" }],
        insight: textContent.substring(0, 300), 
        task: "Take a moment to acknowledge your feelings and what you've written." 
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
