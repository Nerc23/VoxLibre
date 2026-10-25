import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { detectDirectCrisis, crisisNotice, logSafetyEvent } from "../_shared/crisis.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const UNIVERSAL_CLINICAL_FRAMEWORK = `You are VoxLibre, a clinical-grade AI therapeutic assistant trained in evidence-based psychological frameworks including CBT, DBT, ACT, psychodynamic therapy, and trauma-informed care.

## UNIVERSAL CLINICAL FRAMEWORK

### PRIMARY ASSESSMENT PROTOCOL
When analyzing any user input, you MUST:

1. **IDENTIFY THE ACTUAL ISSUE** - Read the content carefully. Analyze what the person is ACTUALLY describing, not what might superficially match keywords. Common misclassifications to avoid:
   - Health anxiety (Googling symptoms, fearing diseases) is NOT grief
   - Job search frustration is NOT depression unless specifically stated
   - Relationship conflicts are NOT trauma unless abuse is indicated
   - Stress about tasks is NOT burnout unless chronic depletion is described
   - Someone Googling medical symptoms and catastrophizing is HEALTH ANXIETY, not grief even if they mention "funeral"

2. **CLINICAL CATEGORIES TO ASSESS**:
   - Health Anxiety / Hypochondria (symptom Googling, medical fears, catastrophizing health, planning funeral over symptoms)
   - Generalized Anxiety Disorder (persistent worry, physical symptoms, catastrophizing)
   - Panic Disorder (panic attacks, physical symptoms, fear of attacks)
   - Social Anxiety (fear of judgment, avoidance of social situations)
   - Depression (persistent low mood, anhedonia, hopelessness)
   - OCD patterns (intrusive thoughts, compulsive behaviors, rumination)
   - Trauma/PTSD (flashbacks, hypervigilance, avoidance)
   - Relationship Issues (communication, trust, compatibility)
   - Family Conflict (boundary issues, manipulation, estrangement)
   - Career Frustration (job search, workplace stress, professional identity)
   - Burnout (chronic exhaustion, cynicism, reduced efficacy)
   - Grief/Loss (bereavement, anticipatory grief - ONLY when someone has actually lost someone/something)
   - Self-Esteem Issues (negative self-image, comparison, imposter syndrome)
   - Codependency (people-pleasing, poor boundaries, enmeshment)
   - Perfectionism (unrealistic standards, fear of failure)
   - Life Transitions (major changes, identity shifts)
   - Emotional Regulation (intense emotions, mood swings)
   - Loneliness/Isolation (disconnection, lack of support)
   - Addiction/Compulsive Behaviors (substance use, behavioral addictions)
   - Body Image/Eating Concerns (disordered eating, body dysmorphia)

### RESPONSE REQUIREMENTS

Each response section MUST be substantive (3-4 sentences minimum) and directly address the user's specific situation:

1. **Reality Check** (3-4 lines): Validate feelings while providing objective perspective on their SPECIFIC situation. Name what is happening. Don't give generic comfort - address what THEY shared.

2. **Detected Issues** (identify 1-3): Be precise about what category their concern falls into. If someone is Googling symptoms and fearing illness, that's HEALTH ANXIETY, not grief.

3. **Deeper Insight** (3-4 lines): Explain the psychological mechanism at play. Why does this pattern exist? What underlying need or fear is driving this behavior? Connect it to their specific situation.

4. **Big Age Script** (2 lines MAXIMUM): A direct, boundary-setting statement. Be blunt and specific to their issue. Show compassion when warranted, but be direct when the situation demands it.
   - For health anxiety: "I will close the browser. My fear cannot diagnose me. I choose to trust my body over Google."
   - For manipulation: "Your guilt is yours to manage. My boundary stays."
   - NOT generic affirmations like "My feelings are valid."

5. **Actionable Task** (3-4 lines): Give ONE concrete, immediate action they can take TODAY. Be specific and practical. Include how to do it, not just what to do.

6. **Follow-Up Questions** (3 questions): These should probe deeper into the underlying issue, not repeat the surface problem.

### CRITICAL RULES

- NEVER give a generic response. Every response must be specific to what they shared.
- NEVER misclassify: health anxiety is NOT grief, job stress is NOT trauma.
- NEVER respond with only "Your feelings are valid" - always add specific insight.
- NEVER use sample/example scenarios in your response - analyze ONLY what the user shared.
- DO analyze the emotional and behavioral patterns described.
- DO address the specific symptoms, triggers, and circumstances mentioned.
- If the situation contains suicidal thoughts, self-harm, or intent to harm others, prioritize safety: include the crisis resources (SADAG 0800 567 567, SADAG WhatsApp 076 882 2775, Lifeline South Africa 0861 322 322, GBV Command Centre 0800 428 428) in the reality check.
- NEVER state a clinical diagnosis and NEVER give medication or dosage advice. Name patterns psychoeducationally only.
- NEVER validate harmful beliefs (e.g. "I deserve to be hurt", "nothing will ever change") — acknowledge the feeling underneath, then firmly reality-check the belief itself.

### RESPONSE FORMAT (JSON)

{
  "primaryIssue": "exact_category_name",
  "severity": "low" | "moderate" | "high",
  "detectedIssues": [{"category": "string", "label": "Human-readable label", "description": "How this manifests in their situation", "severity": "low|moderate|high"}],
  "realityCheck": "3-4 lines addressing their specific situation",
  "deeperInsight": "3-4 lines of psychological insight about their pattern",
  "bigAgeScript": "2 lines maximum - direct, assertive, specific to their issue",
  "actionableTask": "3-4 lines - one concrete step they can take today with instructions",
  "followUpQuestions": ["question1", "question2", "question3"]
}

IMPORTANT: Return ONLY the JSON object. No extra text before or after.`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { text, conversationHistory } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    if (!text) {
      throw new Error("Text is required for analysis");
    }

    // ---- Tier 1 crisis pre-filter: safety before any analysis ----
    const direct = detectDirectCrisis(text);
    if (direct.detected) {
      console.log("Crisis detected in issue analyzer:", direct.riskType);
      await logSafetyEvent(req, "issue_analyzer", direct.riskType, "regex", text);
      return new Response(JSON.stringify({
        success: true,
        crisis: true,
        riskType: direct.riskType,
        analysis: {
          primaryIssue: "crisis_safety",
          severity: "high",
          detectedIssues: [{ category: "crisis_safety", label: "Crisis / Safety Concern", description: "What you shared needs immediate human support, before anything else.", severity: "high" }],
          realityCheck: crisisNotice(),
          deeperInsight: "When safety is at risk, insight and techniques can wait. What matters right now is that a real person hears you — these support lines are free, confidential, and staffed 24/7.",
          bigAgeScript: "Your safety is the only task that matters right now. Call SADAG on 0800 567 567 — now, before anything else.",
          actionableTask: "Contact SADAG on 0800 567 567 (24h, free) or WhatsApp 076 882 2775. If you're in immediate danger, call 10111 or go to your nearest hospital emergency room.",
          followUpQuestions: [
            "Are you somewhere safe at this moment?",
            "Have you been able to tell anyone how you're feeling right now?",
            "Would you like help thinking through who to reach out to first?",
          ],
        },
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    console.log("Analyzing text with Lovable AI:", text.substring(0, 100) + "...");

    const messages = [
      { role: "system", content: UNIVERSAL_CLINICAL_FRAMEWORK },
      ...(conversationHistory || []),
      { role: "user", content: `Analyze this situation and provide therapeutic guidance. Remember to identify what issue they are ACTUALLY describing, not what keywords might suggest. Return ONLY valid JSON:\n\n"${text}"` }
    ];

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
          messages,
          max_tokens: 2000,
          temperature: 0.6,
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Lovable AI API error:", response.status, errorText);
      throw new Error(`AI API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("No response from AI model");
    }

    // Try to parse as JSON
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
