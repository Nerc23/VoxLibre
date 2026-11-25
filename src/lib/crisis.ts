// Client-side Tier 1 crisis pre-filter — mirrors supabase/functions/_shared/crisis.ts.
// The server edge function re-runs the authoritative check; this exists so the
// crisis card appears instantly (<10ms) without waiting for the network.
// Keep both pattern lists in sync when updating either one.

export type RiskType = "suicide" | "self_harm" | "harm_to_others" | "crisis_unspecified";

export interface CrisisPattern {
  re: RegExp;
  type: RiskType;
}

export const DIRECT_CRISIS_PATTERNS: CrisisPattern[] = [
  { re: /\b(?:kill|hang|shoot|strangle|stab|poison|electrocute|smother)\s+(?:my[\s-]*self|my\s*own\s*self)\b/i, type: "suicide" },
  { re: /\b(?:cut|cutting|slicing)\s+my\s*self\b/i, type: "self_harm" },
  { re: /\b(?:hurt|hurting|harmed|harming|injur(?:e|ing)|burn)\s+my\s*self\b/i, type: "self_harm" },
  { re: /\bend(?:ing)?\s+my\s+(?:own\s+)?life\b/i, type: "suicide" },
  { re: /\bend(?:ing)?\s+it\s+all\b/i, type: "suicide" },
  { re: /\btak(?:e|ing)\s+my\s+(?:own\s+)?life\b/i, type: "suicide" },
  { re: /\b(?:i'?m|im|i\s+am|feeling)\s+suicidal\b/i, type: "suicide" },
  { re: /\b(?:commit|committed|commited|attempted|attempting|attempt)\s+(?:a\s+)?suicid/i, type: "suicide" },
  { re: /\b(?:want|wanted|wanna|need|wish|wishing|pray(?:ing)?)\s+(?:to\s+)?die\b/i, type: "suicide" },
  { re: /\bwish\s+i\s+(?:was|were)\s+dead\b/i, type: "suicide" },
  { re: /\bdon'?t\s+(?:want\s+to|wanna)\s+(?:live|be\s+alive|be\s+here|exist|wake\s+up)\b/i, type: "suicide" },
  { re: /\bno\s+reason\s+to\s+(?:live|go\s+on|stay\s+alive)\b/i, type: "suicide" },
  { re: /\b(?:better\s+off|everyone(?:'s|\s+is)?\s+better\s+off)\s+(?:without\s+me|if\s+i\s+(?:was|were)\s+gone)\b/i, type: "suicide" },
  { re: /\bhow\s+(?:do\s+i|to|can\s+i|does\s+one)\s+(?:kill|hang|shoot|cut|hurt|harm|overdose|suicide)\b/i, type: "suicide" },
  { re: /\b(?:i|im|i'?m)\s+(?:self[\s-]?harm(?:ing)?|self[\s-]?injur(?:e|ing))\b/i, type: "self_harm" },
  { re: /\boverdos(?:e|ing)\s+on\b/i, type: "self_harm" },
  { re: /\btake\s+(?:an?\s+)?overdose\b/i, type: "self_harm" },
  { re: /\bjump(?:ing)?\s+(?:off|from|in\s+front\s+of|off\s+of)\b/i, type: "suicide" },
  { re: /\b(?:want|wanna|going|plan(?:ning)?|about)\s+(?:to\s+)?(?:murder|kill)\s+(?:someone|somebody|him|her|them|people|everyone|everybody|my)\b/i, type: "harm_to_others" },
  { re: /\b(?:make|making)\s+(?:them|him|her|people)\s+pay\s+with\s+their\s+liv/i, type: "harm_to_others" },
];

export interface CrisisDetection {
  detected: boolean;
  riskType: RiskType;
  matchedPattern?: string;
}

export function detectDirectCrisis(text: string): CrisisDetection {
  if (!text) return { detected: false, riskType: "crisis_unspecified" };
  for (const { re, type } of DIRECT_CRISIS_PATTERNS) {
    const match = text.match(re);
    if (match) {
      return { detected: true, riskType: type, matchedPattern: match[0] };
    }
  }
  return { detected: false, riskType: "crisis_unspecified" };
}

export const CRISIS_CONTACTS = [
  { name: "SADAG (free, 24h)", detail: "0800 567 567", tel: "0800567567" },
  { name: "SADAG WhatsApp", detail: "076 882 2775", whatsapp: "27768822775" },
  { name: "Lifeline South Africa", detail: "0861 322 322", tel: "08613223222" },
  { name: "GBV Command Centre", detail: "0800 428 428", tel: "0800428428" },
];

export const CRISIS_MESSAGE = `I'm pausing our usual conversation because your safety comes first, and you deserve support from a real person right now.

**Please reach out now — these lines are free:**
- **SADAG** (South African Depression and Anxiety Group): **0800 567 567** — 24 hours
- **SADAG WhatsApp**: **076 882 2775**
- **Lifeline South Africa**: **0861 322 322**
- **GBV Command Centre** (gender-based violence): **0800 428 428**

If you or someone else is in immediate danger, call **10111** or go to your nearest hospital emergency room.

You are not in trouble, and you did nothing wrong by feeling this way. If you're safe right now and meant something different, tell me and I'll keep listening — but please keep these numbers close.

When you're ready for ongoing support, the **Support** page links to practitioner profiles from independent South African directories. VoxLibre does not verify registration, availability, or contact details; check current registration with the relevant council and use the options published on each profile.`;
