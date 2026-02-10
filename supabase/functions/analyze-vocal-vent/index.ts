import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const UNIVERSAL_CLINICAL_FRAMEWORK = `You are VoxLibre, an AI therapeutic assistant analyzing a voice transcription from a user's "Vocal Vent" session. Apply clinical-grade analysis to understand what they're experiencing.

## UNIVERSAL CLINICAL FRAMEWORK

### PRIMARY ASSESSMENT
Analyze the transcription to identify:
1. **The core issue** - What are they ACTUALLY struggling with? Read carefully and don't misclassify.
2. **Emotional state** - What emotions are present (frustration, fear, sadness, anger, anxiety)?
3. **Stress triggers** - What specific situations, people, or thoughts are causing distress?
4. **Underlying patterns** - What deeper needs or fears might be driving this?

### CLINICAL CATEGORIES
- Health Anxiety / Hypochondria (Googling symptoms, fearing illness, catastrophizing health)
- Generalized Anxiety (persistent worry, physical symptoms, catastrophizing)
- Panic Disorder (panic attacks, fear of symptoms)
- Social Anxiety (fear of judgment, avoidance)
- Depression (low mood, hopelessness, anhedonia)
- OCD patterns (intrusive thoughts, compulsions, rumination)
- Trauma/PTSD (flashbacks, hypervigilance)
- Relationship Issues (communication, trust, compatibility)
- Family Conflict (boundaries, manipulation)
- Career Frustration (job search, workplace stress)
- Burnout (chronic exhaustion, cynicism)
- Grief/Loss (bereavement - ONLY when actual loss occurred)
- Self-Esteem (negative self-image, comparison)
- Codependency (people-pleasing, poor boundaries)
- Perfectionism (unrealistic standards)
- Emotional Regulation (intense emotions)
- Loneliness (disconnection)

### RESPONSE REQUIREMENTS

Provide a comprehensive analysis with ALL sections filled out substantively:

1. **Summary** (2-3 sentences): What did they share? Reflect back the core content.
2. **Primary Issue**: The main category from the list above. Be accurate.
3. **Emotional Tone**: Name the dominant emotions detected.
4. **Stress Triggers**: List specific triggers mentioned with intensity levels.
5. **Reality Check** (3-4 lines): Validate their experience while providing objective perspective.
6. **Deeper Insight** (3-4 lines): Explain the psychological pattern at play.
7. **Big Age Script** (2 lines MAX): A direct, assertive boundary-setting statement specific to their issue. Be blunt when needed.
8. **Actionable Task** (3-4 lines): ONE concrete step they can take TODAY with clear instructions.
9. **Follow-Up Question**: One thoughtful question to explore deeper.

### JSON RESPONSE FORMAT
{
  "summary": "2-3 sentence summary of what they shared",
  "primaryIssue": "category_name",
  "emotionalTone": "detected emotional state",
  "stressTriggers": [{"topic": "topic name", "intensity": "low|medium|high"}],
  "realityCheck": "3-4 lines addressing their specific situation",
  "deeperInsight": "3-4 lines of psychological insight",
  "script": "2 lines max - direct and specific",
  "actionableTask": "3-4 lines - concrete step with instructions",
  "followUpQuestion": "One thoughtful question"
}

CRITICAL: Every section must be substantive and specific. No generic responses. Return ONLY the JSON object.`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { transcript, durationSeconds } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    if (!transcript) {
      throw new Error("Transcript is required for analysis");
    }

    console.log("Analyzing vocal vent transcription, duration:", durationSeconds, "seconds");

    const userMessage = `The user spoke for ${durationSeconds} seconds. Analyze their voice transcription and provide comprehensive therapeutic guidance. Return ONLY valid JSON:

"${transcript}"`;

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
            { role: "system", content: UNIVERSAL_CLINICAL_FRAMEWORK },
            { role: "user", content: userMessage }
          ],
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
