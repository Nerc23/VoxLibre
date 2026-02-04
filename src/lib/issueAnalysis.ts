// Shared issue analysis logic for AI Chat and Journal

export type IssueCategory = 
  | "fog_manipulation"
  | "anxiety"
  | "depression"
  | "relationship"
  | "trauma"
  | "stress"
  | "self_esteem"
  | "life_transition"
  | "grief"
  | "family_conflict"
  | "addiction"
  | "eating_disorder"
  | "anger"
  | "loneliness"
  | "identity"
  | "perfectionism"
  | "emotional_regulation"
  | "codependency"
  | "chronic_illness"
  | "body_image";

export interface DetectedIssue {
  category: IssueCategory;
  label: string;
  description: string;
  severity: "low" | "moderate" | "high";
}

export function detectIssues(text: string): DetectedIssue[] {
  const lowerText = text.toLowerCase();
  const detectedIssues: DetectedIssue[] = [];

  // FOG Detection
  const hasFear = /threat|remember this|consequences|you'll regret|watch out/i.test(text);
  const hasObligation = /after everything|you owe|family duty|sacrifice|should|have to/i.test(text);
  const hasGuilt = /selfish|ungrateful|bad person|yooooh|ao|disappointed|ashamed/i.test(text);

  if (hasFear || hasObligation || hasGuilt) {
    detectedIssues.push({
      category: "fog_manipulation",
      label: "Emotional Manipulation (FOG)",
      description: "Fear, Obligation, and Guilt tactics detected.",
      severity: "high"
    });
  }

  // Anxiety Detection
  if (/anxious|panic|can't breathe|chest tight|worry|what if|dread|nervous|afraid|scared|overwhelm/i.test(lowerText)) {
    detectedIssues.push({
      category: "anxiety",
      label: "Anxiety Patterns",
      description: "Signs of anxiety, worry, or panic responses.",
      severity: /panic|can't breathe|chest tight/i.test(lowerText) ? "high" : "moderate"
    });
  }

  // Depression Detection
  if (/depressed|hopeless|empty|no energy|can't get out of bed|no motivation|numb|worthless|going through the motions/i.test(lowerText)) {
    detectedIssues.push({
      category: "depression",
      label: "Depression Indicators",
      description: "Signs of low mood, hopelessness, or lack of motivation.",
      severity: "high"
    });
  }

  // Self-esteem Issues
  if (/not good enough|fraud|imposter|inadequate|failure|behind|everyone else|compared to|should be/i.test(lowerText)) {
    detectedIssues.push({
      category: "self_esteem",
      label: "Self-Worth Concerns",
      description: "Patterns of negative self-comparison and inadequacy.",
      severity: "moderate"
    });
  }

  // Relationship Issues
  if (/partner|relationship|same fight|not compatible|divorce|break up|trust issues|communication/i.test(lowerText)) {
    detectedIssues.push({
      category: "relationship",
      label: "Relationship Challenges",
      description: "Relationship dynamics needing attention.",
      severity: "moderate"
    });
  }

  // Burnout/Stress
  if (/burnout|exhausted|drained|no energy|overwhelmed|too much|can't cope|stress|overwork/i.test(lowerText)) {
    detectedIssues.push({
      category: "stress",
      label: "Burnout & Stress",
      description: "Signs of chronic stress or burnout.",
      severity: /burnout|exhausted|can't cope/i.test(lowerText) ? "high" : "moderate"
    });
  }

  // Grief
  if (/grief|loss|passed|died|death|mourning|miss them|moving on|funeral/i.test(lowerText)) {
    detectedIssues.push({
      category: "grief",
      label: "Grief & Bereavement",
      description: "Processing loss and grief.",
      severity: "high"
    });
  }

  // Perfectionism
  if (/perfect|flawless|mistake|mess up|failure|not good enough|high standards/i.test(lowerText)) {
    detectedIssues.push({
      category: "perfectionism",
      label: "Perfectionism",
      description: "Unrealistic standards and fear of mistakes.",
      severity: "moderate"
    });
  }

  // Loneliness
  if (/lonely|alone|isolated|no friends|disconnected|no one understands/i.test(lowerText)) {
    detectedIssues.push({
      category: "loneliness",
      label: "Loneliness & Isolation",
      description: "Feelings of disconnection.",
      severity: "moderate"
    });
  }

  // Trauma
  if (/trauma|ptsd|flashback|nightmare|abuse|assault|violated/i.test(lowerText)) {
    detectedIssues.push({
      category: "trauma",
      label: "Trauma & PTSD",
      description: "Signs of trauma responses.",
      severity: "high"
    });
  }

  // Family conflict
  if (/family|parents|mother|father|mom|dad|sibling|sister|brother/i.test(lowerText) && /conflict|fight|toxic|controlling/i.test(lowerText)) {
    detectedIssues.push({
      category: "family_conflict",
      label: "Family Conflict",
      description: "Family relationship challenges.",
      severity: "moderate"
    });
  }

  // Codependency
  if (/codependent|people pleasing|people-pleasing|can't say no|their needs|my needs don't matter/i.test(lowerText)) {
    detectedIssues.push({
      category: "codependency",
      label: "Codependency",
      description: "Unhealthy relationship dependencies.",
      severity: "moderate"
    });
  }

  // Anger
  if (/angry|rage|furious|explosive|temper|lash out/i.test(lowerText)) {
    detectedIssues.push({
      category: "anger",
      label: "Anger Issues",
      description: "Difficulty managing anger.",
      severity: "moderate"
    });
  }

  // Identity
  if (/identity|who am i|don't know myself|lost myself|authentic/i.test(lowerText)) {
    detectedIssues.push({
      category: "identity",
      label: "Identity Issues",
      description: "Questions about self and authenticity.",
      severity: "moderate"
    });
  }

  // Life transition
  if (/new job|moving|divorce|retirement|career change|starting over/i.test(lowerText)) {
    detectedIssues.push({
      category: "life_transition",
      label: "Life Transition",
      description: "Navigating major life changes.",
      severity: "moderate"
    });
  }

  // Emotional regulation
  if (/can't control|emotions|outburst|crying|mood swing|intense feelings/i.test(lowerText)) {
    detectedIssues.push({
      category: "emotional_regulation",
      label: "Emotional Regulation",
      description: "Difficulty managing intense feelings.",
      severity: "moderate"
    });
  }

  // Addiction
  if (/addicted|addiction|drinking|drugs|gambling|can't stop/i.test(lowerText)) {
    detectedIssues.push({
      category: "addiction",
      label: "Addiction Patterns",
      description: "Signs of addictive behaviors.",
      severity: "high"
    });
  }

  // Body image
  if (/body|weight|fat|ugly|appearance|hate how i look/i.test(lowerText)) {
    detectedIssues.push({
      category: "body_image",
      label: "Body Image Issues",
      description: "Concerns about physical appearance.",
      severity: "moderate"
    });
  }

  // Eating disorder
  if (/eating|binge|purge|starving|restrict|calories|anorexia|bulimia/i.test(lowerText)) {
    detectedIssues.push({
      category: "eating_disorder",
      label: "Eating Concerns",
      description: "Disordered eating patterns.",
      severity: "high"
    });
  }

  // Chronic illness
  if (/chronic|pain|illness|disease|condition|disability|diagnosis/i.test(lowerText)) {
    detectedIssues.push({
      category: "chronic_illness",
      label: "Chronic Illness",
      description: "Coping with ongoing health issues.",
      severity: "moderate"
    });
  }

  return detectedIssues;
}

export const therapeuticResponses: Record<IssueCategory, {
  realityCheck: string;
  insight: string;
  script: string;
  task: string;
  followUp: string[];
}> = {
  fog_manipulation: {
    realityCheck: "You are being subjected to emotional manipulation tactics. Your boundaries are valid, and 'no' is a complete sentence.",
    insight: "People who use FOG tactics often learned them as survival mechanisms. Understanding this helps you respond without absorbing the guilt.",
    script: "I understand you have expectations, but I am not able to meet them right now. I'm happy to discuss alternatives that work for both of us.",
    task: "Write down 3 times you successfully held a boundary, no matter how small.",
    followUp: ["How long have these patterns been present?", "What would happen if you held your boundary?", "Who supports your right to say no?"]
  },
  anxiety: {
    realityCheck: "Your nervous system is responding to perceived threats. The fears feel real, but they are not facts.",
    insight: "Anxiety tries to 'help' by preparing you for worst-cases. Acknowledge its intention while recognizing not every thought deserves full attention.",
    script: "I'm working through something difficult right now. I may need to step back until I feel more grounded.",
    task: "Practice 5-4-3-2-1 grounding: 5 things you see, 4 you touch, 3 you hear, 2 you smell, 1 you taste.",
    followUp: ["When did you first start feeling this way?", "What does your body feel like when anxiety peaks?", "What would you do if the worst case happened?"]
  },
  depression: {
    realityCheck: "You are experiencing depression symptoms. This is not a character flaw—it's a condition that responds to treatment.",
    insight: "Depression lies. It tells you you've always felt this way and always will. Neither is true. Small actions can slowly shift your neurochemistry.",
    script: "I'm not at my best right now, and I'm taking steps to address it. I appreciate your patience.",
    task: "Do one small thing for your body today: drink water, take a shower, or step outside for 2 minutes.",
    followUp: ["When did you last feel 'like yourself'?", "Are there activities that bring even small moments of relief?", "Have you experienced this before? What helped?"]
  },
  relationship: {
    realityCheck: "Relationship conflicts often have patterns. You can only control your own responses. Healthy relationships require mutual effort.",
    insight: "The same argument recurring means the real issue hasn't been addressed. Often it's about feeling heard, valued, or respected.",
    script: "I want us to work through this, but differently. Can we both commit to listening before responding?",
    task: "Write down what you actually need from this relationship—be honest with yourself first.",
    followUp: ["If this conflict was resolved, what would be different?", "What are you afraid would happen if you expressed your true feelings?", "What first attracted you to this person?"]
  },
  trauma: {
    realityCheck: "What happened to you was real and its impact is valid. Trauma responses are your brain's way of protecting you. Healing is possible.",
    insight: "Trauma isn't what happened to you—it's what happened inside you as a result. Your brain adapted to survive.",
    script: "This is bringing up difficult feelings for me. I need to pause and take care of myself before continuing.",
    task: "Create a 'safety anchor': one person to text, one comforting object, one phrase to repeat when triggered.",
    followUp: ["Are there specific triggers that bring up these feelings?", "Who knows about what happened?", "What do you need to feel safe right now?"]
  },
  stress: {
    realityCheck: "You are carrying more than is sustainable. Chronic stress affects your body, mind, and relationships. Burnout is a warning sign.",
    insight: "Burnout isn't fixed by a vacation—it requires systemic change. Your body is telling you something needs to be fundamentally different.",
    script: "I'm at capacity right now. I need to prioritize what's already on my plate before taking on anything new.",
    task: "Block 30 minutes this week labeled 'Not Available.' Protect that time like a critical meeting.",
    followUp: ["What would have to change for your situation to feel manageable?", "When was the last time you truly rested?", "What are you sacrificing by continuing at this pace?"]
  },
  self_esteem: {
    realityCheck: "Comparison is a thief of joy. Everyone's timeline is different. Your worth is not measured by external milestones.",
    insight: "The voice criticizing you often sounds like someone from your past. Whose voice is it really?",
    script: "I'm learning to trust my own timeline. I'm exactly where I need to be for my journey.",
    task: "Write 3 things you've accomplished that have nothing to do with external validation.",
    followUp: ["Whose standards are you measuring yourself against?", "What would you say to a friend who described themselves this way?", "When you imagine 'success,' whose definition is it?"]
  },
  life_transition: {
    realityCheck: "Change is inherently stressful, even positive change. Feeling uncertain during transitions is normal.",
    insight: "Transitions involve grief—even for positive changes. You may be mourning your old identity while the new one forms.",
    script: "I'm navigating a lot of change right now. I'm giving myself grace as I figure out my next steps.",
    task: "Make a 'letting go' list and a 'looking forward' list. Acknowledge both grief and possibility.",
    followUp: ["What are you leaving behind that you'll miss?", "What excites you about this change?", "What would help you feel more grounded?"]
  },
  grief: {
    realityCheck: "Grief has no timeline. The pressure to 'move on' often comes from others' discomfort. Your process is your own.",
    insight: "Grief isn't linear. You don't 'complete' stages. It comes in waves, and that's not regression—it's the nature of loss.",
    script: "I'm still processing my loss at my own pace. I appreciate support, not timelines.",
    task: "Find one photo, song, or object that connects you to your loved one. Spend 5 minutes with it today.",
    followUp: ["What do you wish people understood about your grief?", "Are there any rituals that have brought comfort?", "What would your loved one want you to know?"]
  },
  family_conflict: {
    realityCheck: "Family dynamics are complex and rooted in generational patterns. Setting boundaries doesn't mean you don't love them.",
    insight: "Family often knows which buttons to push because they installed them. Recognizing patterns is the first step.",
    script: "I love you, and I also need to set boundaries for my own wellbeing. Both things can be true.",
    task: "Identify one boundary you need. Write it in a single sentence. You don't have to communicate it yet.",
    followUp: ["What role did you play in your family growing up?", "What boundary would make the biggest difference?", "What are you afraid of losing?"]
  },
  addiction: {
    realityCheck: "Addiction is a coping mechanism that has outlived its usefulness. It's not about willpower—it's about addressing underlying pain.",
    insight: "Recovery isn't about willpower—it's about building a life you don't want to escape from.",
    script: "I'm working on making healthier choices. I need support, not judgment, as I figure this out.",
    task: "Notice your triggers today without acting on them. Just observe: 'I'm feeling the urge because ____.'",
    followUp: ["What triggers the urge most strongly?", "What would your life look like without this behavior?", "What has prevented change in the past?"]
  },
  eating_disorder: {
    realityCheck: "Your relationship with food is complex. These patterns often develop as ways to cope with deeper issues. Recovery is possible.",
    insight: "Disordered eating is rarely about food. It's often about control, self-punishment, or numbing.",
    script: "My relationship with my body is my own journey. I don't need advice—I need understanding.",
    task: "Eat one meal today without distraction. Notice the experience without judgment.",
    followUp: ["What does food represent to you beyond nutrition?", "When did your relationship with food become complicated?", "What would it mean to let go of this control?"]
  },
  anger: {
    realityCheck: "Anger is often a protective emotion covering more vulnerable feelings like hurt, fear, or shame.",
    insight: "Anger often arises when a boundary has been crossed. Get curious: what is the anger trying to protect?",
    script: "I need to step away and calm down before I say something I don't mean. Let's revisit this when I'm regulated.",
    task: "Next time you feel anger rising, pause and ask: 'What am I really feeling underneath this?'",
    followUp: ["What feeling usually comes right before the anger?", "Whose anger did you witness growing up?", "What would happen if you expressed the feeling underneath?"]
  },
  loneliness: {
    realityCheck: "Feeling lonely doesn't mean you're unlovable. Connection requires vulnerability, and modern life makes meaningful relationships harder.",
    insight: "Being around people isn't the same as feeling connected. Quality matters more than quantity.",
    script: "I'm working on building connections that feel meaningful. It's a process, one step at a time.",
    task: "Reach out to one person today, even with a simple message. Connection starts with small steps.",
    followUp: ["What does meaningful connection look like to you?", "What prevents you from reaching out?", "When did you last feel truly understood?"]
  },
  identity: {
    realityCheck: "Exploring your identity is a sign of growth, not confusion. Authenticity requires questioning what you were taught.",
    insight: "Identity isn't fixed—it evolves throughout life. The question isn't 'who am I?' but 'who am I becoming?'",
    script: "I'm exploring who I really am. I ask for patience and acceptance as I figure this out.",
    task: "Write about a time you felt most authentically yourself. What were you doing? What felt true?",
    followUp: ["Who were you before the world told you who to be?", "What parts of yourself have you hidden?", "If you could live authentically, what would change?"]
  },
  perfectionism: {
    realityCheck: "Perfectionism is often rooted in fear of rejection or not being enough. Good enough is truly good enough.",
    insight: "Behind perfectionism is often a child who learned love was conditional on performance. You were worthy before you achieved anything.",
    script: "Done is better than perfect. I'm learning to accept 'good enough' as actually good enough.",
    task: "Intentionally do something 'imperfectly' today. Send an email without re-reading it 5 times.",
    followUp: ["What would happen if you made a mistake?", "Who first made you feel you had to be perfect?", "What would 'good enough' look like?"]
  },
  emotional_regulation: {
    realityCheck: "Intense emotions can feel overwhelming, but they are temporary states. You can learn to ride the waves.",
    insight: "Big emotions often have origins in unmet childhood needs. The intensity may be the child inside finally expressing what was suppressed.",
    script: "I'm feeling overwhelmed right now. I need a few minutes to collect myself before responding.",
    task: "Create an 'emotional first aid kit': list 3 things that soothe you (music, textures, scents).",
    followUp: ["What happens in your body when emotions feel overwhelming?", "Were emotions welcomed in your family?", "What do you do when you feel out of control?"]
  },
  codependency: {
    realityCheck: "Putting yourself last isn't selfless—it's self-abandonment. Your needs matter as much as anyone else's.",
    insight: "Your worth is not determined by how much you sacrifice. Healthy relationships involve interdependence.",
    script: "I care about you, and I also need to take care of myself. My needs matter too.",
    task: "Practice saying 'I'll think about it' instead of immediately saying yes. Check in with your own needs.",
    followUp: ["What do you get from putting others first?", "What would happen if you said no?", "When did you learn your needs were less important?"]
  },
  chronic_illness: {
    realityCheck: "Living with chronic conditions is exhausting in ways others may not see. Your mental health matters as much as physical.",
    insight: "Invisible illness is doubly exhausting: managing the condition AND others' disbelief. Your experience is valid.",
    script: "My condition is real, even if you can't see it. I need accommodation, not skepticism.",
    task: "Write a letter to your body—not with frustration, but appreciation for what it's managing.",
    followUp: ["How has your condition changed how you see yourself?", "What support do you have—and need?", "What do you wish others understood?"]
  },
  body_image: {
    realityCheck: "Your body is the least interesting thing about you. Cultural standards are often unrealistic and constantly changing.",
    insight: "The relationship with your body is the longest of your life. Working toward neutrality is a worthy goal.",
    script: "Comments about my body aren't helpful. I'd appreciate if we could talk about something else.",
    task: "Identify 3 things your body can DO. Thank your legs for carrying you, your hands for creating.",
    followUp: ["When did you first become aware of your body negatively?", "Whose voice do you hear when criticizing your appearance?", "What would change if you accepted your body today?"]
  }
};
