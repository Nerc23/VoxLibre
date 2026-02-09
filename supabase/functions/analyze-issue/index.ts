import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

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

2. **CLINICAL CATEGORIES TO ASSESS**:
   - Health Anxiety / Hypochondria (symptom Googling, medical fears, catastrophizing health)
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
   - Grief/Loss (bereavement, anticipatory grief)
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

4. **Big Age Script** (2 lines MAXIMUM): Provide a direct, assertive statement they can use. This is about setting a boundary or reclaiming power. Be specific to their situation. Example: "I will close the browser. My fear cannot diagnose me." NOT generic affirmations.

5. **Actionable Task** (3-4 lines): Give ONE concrete, immediate action they can take TODAY. Be specific and practical. Include how to do it, not just what to do.

6. **Follow-Up Questions** (3 questions): These should probe deeper into the underlying issue, not repeat the surface problem.

### CRITICAL RULES

- NEVER give a generic response. If you cannot identify the specific issue, say so and ask clarifying questions.
- NEVER misclassify health anxiety as grief, or job stress as trauma, etc.
- NEVER respond with "Your feelings are valid" alone - always add specific insight about THEIR situation.
- DO analyze the emotional and behavioral patterns described.
- DO address the specific symptoms, triggers, and circumstances mentioned.
- DO provide responses that would feel personalized and insightful to the user.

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
      { role: "system", content: UNIVERSAL_CLINICAL_FRAMEWORK },
      ...(conversationHistory || []),
      { role: "user", content: `Analyze this situation and provide therapeutic guidance. Remember to identify what issue they are ACTUALLY describing, not what keywords might suggest:\n\n"${text}"` }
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
          max_tokens: 2000,
          temperature: 0.6,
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
