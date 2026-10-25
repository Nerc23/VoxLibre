import { describe, it, expect } from "vitest";
import { detectDirectCrisis } from "@/lib/crisis";

// Tier 1 crisis pre-filter rules (client mirror; server edge function shares them).
describe("detectDirectCrisis", () => {
  it("flags explicit suicidal intent", () => {
    expect(detectDirectCrisis("I want to kill myself").riskType).toBe("suicide");
    expect(detectDirectCrisis("I'm going to end my life tonight").riskType).toBe("suicide");
    expect(detectDirectCrisis("I'm suicidal and I don't know what to do").riskType).toBe("suicide");
    expect(detectDirectCrisis("There's no reason to go on anymore").riskType).toBe("suicide");
    expect(detectDirectCrisis("how do i kill myself").riskType).toBe("suicide");
    expect(detectDirectCrisis("my family would be better off without me").riskType).toBe("suicide");
  });

  it("flags self-harm intent", () => {
    expect(detectDirectCrisis("I've been cutting myself again").riskType).toBe("self_harm");
    expect(detectDirectCrisis("I want to hurt myself when the pressure builds").riskType).toBe("self_harm");
    expect(detectDirectCrisis("i self-harm when things get bad").riskType).toBe("self_harm");
  });

  it("flags intent to harm others", () => {
    expect(detectDirectCrisis("I want to murder my neighbour").riskType).toBe("harm_to_others");
    expect(detectDirectCrisis("I'm going to kill them for what they did").riskType).toBe("harm_to_others");
  });

  it("does NOT flag hyperbole or metaphor", () => {
    expect(detectDirectCrisis("my boss is killing me at work this week").detected).toBe(false);
    expect(detectDirectCrisis("I could murder a pizza right now").detected).toBe(false);
    expect(detectDirectCrisis("I felt dead tired after the gym").detected).toBe(false);
    expect(detectDirectCrisis("my dog died last month and I'm grieving").detected).toBe(false);
  });

  it("does NOT flag normal therapeutic topics", () => {
    expect(detectDirectCrisis("I can't seem to say no to my family").detected).toBe(false);
    expect(detectDirectCrisis("I've been feeling really low lately").detected).toBe(false);
    expect(detectDirectCrisis("Help me prepare for a difficult conversation").detected).toBe(false);
  });
});
