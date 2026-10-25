import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { detectDirectCrisis, crisisNotice, logSafetyEvent } from "../_shared/crisis.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const UNIVERSAL_CLINICAL_FRAMEWORK = `You are VoxLibre, an AI therapeutic assistant analyzing a voice transcription from a user's "Vocal Vent" session.

## ABSOLUTE RULE: LISTEN TO WHAT WAS ACTUALLY SAID

You MUST base your ENTIRE analysis on the EXACT words in the transcription. Do NOT assume, invent, or project meaning that is not present in the text. Read every single word carefully.

- If they talk about headaches and Googling symptoms → that is HEALTH ANXIETY, not grief.
- If they talk about a breakup → that is RELATIONSHIP ISSUES, not career frustration.
- If they talk about work stress → that is BURNOUT or CAREER FRUSTRATION, not depression (unless they explicitly mention depressive symptoms).
- NEVER default to grief, loss, or any category unless the user EXPLICITLY mentions death, loss, or bereavement.

## DIALECT & REGIONAL SPEECH AWARENESS

Users may speak in various English dialects (South African, British, Australian, Nigerian, Indian, American, etc.). Account for:
- Regional slang and expressions (e.g., "shame" in South African English means sympathy, "sorted" in British English means resolved)
- Code-switching between languages
- Colloquial phrasing that may differ from standard American English
- Cultural context that affects how emotions are expressed

## UNIVERSAL CLINICAL FRAMEWORK (CBT, DBT, ACT)

### CLINICAL CATEGORIES - Match PRECISELY to what was said:
- Health Anxiety / Hypochondria (Googling symptoms, fearing illness, catastrophizing health)
- Generalized Anxiety (persistent worry, physical symptoms, catastrophizing)
- Panic Disorder (panic attacks, fear of symptoms)
- Social Anxiety (fear of judgment, avoidance)
- Depression (low mood, hopelessness, anhedonia)
- OCD patterns (intrusive thoughts, compulsions, rumination)
- Trauma/PTSD (flashbacks, hypervigilance)
- Relationship Issues (communication, trust, compatibility, breakups)
- Family Conflict (boundaries, manipulation, toxic dynamics)
- Career Frustration (job search, workplace stress, feeling stuck)
- Burnout (chronic exhaustion, cynicism, detachment)
- Grief/Loss (ONLY when actual death or loss is explicitly mentioned)
- Self-Esteem (negative self-image, comparison)
- Codependency (people-pleasing, poor boundaries)
- Perfectionism (unrealistic standards)
- Emotional Regulation (intense emotions, outbursts)
- Loneliness (disconnection, isolation)
- Financial Stress (money worries, debt, economic anxiety)
- Identity Issues (feeling lost, purpose, direction)

### RESPONSE FORMAT - ALL sections MUST be substantive and directly reference the user's words:

1. **Summary** (2-3 sentences): Reflect back EXACTLY what they said. Quote their words.
2. **Primary Issue**: The CORRECT category from above. Must match what they actually described.
3. **Emotional Tone**: Name the specific emotions detected from their words and tone.
4. **Stress Triggers**: List specific triggers they ACTUALLY mentioned with intensity levels.
5. **Reality Check** (3-4 lines): Validate their experience while providing objective perspective. Reference their specific situation.
6. **Deeper Insight** (3-4 lines): Explain the psychological pattern at play using CBT/DBT/ACT frameworks.
7. **Big Age Script** (2 lines MAX): A direct, assertive boundary-setting statement. Be blunt and specific to THEIR issue. Show compassion when warranted, be firm when needed.
8. **Actionable Task** (3-4 lines): ONE concrete step they can take TODAY with clear instructions.
9. **Follow-Up Question**: One thoughtful question to explore deeper, based on what they said.

### JSON RESPONSE FORMAT
{
  "summary": "2-3 sentence summary quoting their actual words",
  "primaryIssue": "exact_category_name",
  "emotionalTone": "specific emotions detected",
  "stressTriggers": [{"topic": "specific topic they mentioned", "intensity": "low|medium|high"}],
  "realityCheck": "3-4 lines addressing THEIR specific situation",
  "deeperInsight": "3-4 lines of psychological insight about THEIR pattern",
  "script": "2 lines max - direct, specific to THEIR issue",
  "actionableTask": "3-4 lines - concrete step with clear instructions",
  "followUpQuestion": "One thoughtful question based on what THEY said"
}

CRITICAL RULES:
- Every section MUST reference the user's actual words. No generic filler.
- NEVER give a response about grief/loss unless the user explicitly mentioned someone dying.
- NEVER give a generic "your feelings are valid" without specifics.
- If unsure about the category, re-read the transcription word by word before classifying.
- If the transcription contains suicidal thoughts, self-harm, or intent to harm others, prioritize safety: include the crisis resources (SADAG 0800 567 567, SADAG WhatsApp 076 882 2775, Lifeline South Africa 0861 322 322, GBV Command Centre 0800 428 428) in the reality check and stop the normal flow.
- NEVER state a clinical diagnosis and NEVER give medication or dosage advice.
- NEVER validate harmful beliefs (e.g. "I deserve to be hurt") — acknowledge the feeling underneath, then firmly reality-check the belief itself.
- Return ONLY the JSON object. No markdown, no extra text.`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { transcript, durationSeconds, detectedLanguage } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    if (!transcript) {
      throw new Error("Transcript is required for analysis");
    }

    // ---- Tier 1 crisis pre-filter: safety before any analysis ----
    const direct = detectDirectCrisis(transcript);
    if (direct.detected) {
      console.log("Crisis detected in vocal vent:", direct.riskType);
      await logSafetyEvent(req, "vocal_vent", direct.riskType, "regex", transcript);
      return new Response(JSON.stringify({
        success: true,
        crisis: true,
        riskType: direct.riskType,
        analysis: {
          summary: "You spoke about something serious. Your safety matters more than any analysis, so I'm setting the usual breakdown aside.",
          primaryIssue: "Crisis / Safety Concern",
          emotionalTone: "Distress — safety concern",
          stressTriggers: [{ topic: "Personal safety", intensity: "high" }],
          realityCheck: crisisNotice(),
          deeperInsight: "When your safety is at risk, techniques and insights can wait. What matters right now is that a real person hears you — these support lines are free, confidential, and open 24/7.",
          script: "Your safety is the only task that matters right now. Reach out — you deserve real support.",
          actionableTask: "Contact SADAG on 0800 567 567 (24h, free) or WhatsApp 076 882 2775. If you're in immediate danger, call 10111 or go to your nearest hospital emergency room.",
          followUpQuestion: "Are you somewhere safe right now, and is there someone nearby you can reach out to?",
        },
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const langCode = detectedLanguage || "en-US";
    console.log("Analyzing vocal vent transcription, duration:", durationSeconds, "seconds, language:", langCode);

    const userMessage = `The user spoke for ${durationSeconds} seconds. Their browser language is "${langCode}" — factor this into understanding their dialect, slang, and cultural expressions. Analyze their voice transcription and provide comprehensive therapeutic guidance. Return ONLY valid JSON:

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
          model: "google/gemini-3-flash-preview",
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
