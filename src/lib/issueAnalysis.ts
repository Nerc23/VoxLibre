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
  | "body_image"
  | "career_frustration";

export interface DetectedIssue {
  category: IssueCategory;
  label: string;
  description: string;
  severity: "low" | "moderate" | "high";
}

export function detectIssues(text: string): DetectedIssue[] {
  const lowerText = text.toLowerCase();
  const detectedIssues: DetectedIssue[] = [];

  // Career/Job Search Frustration - PRIORITY CHECK (before general stress)
  if (/job|interview|resume|cv|application|hired|hiring|shortlist|rejected|position|career|employment|unemployed|ats|recruiter|offer|selected/i.test(lowerText)) {
    detectedIssues.push({
      category: "career_frustration",
      label: "Career & Job Search Frustration",
      description: "Struggles with job searching, interviews, or career advancement despite qualifications.",
      severity: /rejected|not selected|not getting|can't seem|frustrat/i.test(lowerText) ? "high" : "moderate"
    });
  }

  // FOG Detection
  const hasFear = /threat|remember this|consequences|you'll regret|watch out/i.test(text);
  const hasObligation = /after everything|you owe|family duty|sacrifice/i.test(text);
  const hasGuilt = /selfish|ungrateful|bad person|yooooh|ao|disappointed|ashamed/i.test(text);

  if (hasFear || hasObligation || hasGuilt) {
    detectedIssues.push({
      category: "fog_manipulation",
      label: "Emotional Manipulation (FOG)",
      description: "Fear, Obligation, and Guilt tactics detected.",
      severity: "high"
    });
  }

  // Anxiety Detection - more specific patterns
  if (/anxious|panic|can't breathe|chest tight|worry|what if|dread|nervous|afraid|scared|overwhelm/i.test(lowerText) && 
      !/job|interview|resume|application/i.test(lowerText)) {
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

  // Self-esteem Issues - excluding job context
  if (/not good enough|fraud|imposter|inadequate|failure|behind|everyone else|compared to/i.test(lowerText) &&
      !/job|interview|resume|application|hired|selected/i.test(lowerText)) {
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

  // Burnout/Stress - but not job search
  if (/burnout|exhausted|drained|no energy|overwhelmed|too much|can't cope|overwork/i.test(lowerText) &&
      !/job|interview|resume|application/i.test(lowerText)) {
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

  // Perfectionism - excluding job context
  if (/perfect|flawless|mistake|mess up|high standards/i.test(lowerText) &&
      !/job|interview|resume|application/i.test(lowerText)) {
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

  // Life transition - including career change but not job search frustration
  if (/new job|moving|divorce|retirement|career change|starting over/i.test(lowerText) &&
      !/rejected|not selected|can't get/i.test(lowerText)) {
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

  // Body image - be more specific to avoid false positives
  if (/hate how i look|ugly|fat|too thin|appearance|body image/i.test(lowerText)) {
    detectedIssues.push({
      category: "body_image",
      label: "Body Image Issues",
      description: "Concerns about physical appearance.",
      severity: "moderate"
    });
  }

  // Eating disorder - be very specific
  if (/binge|purge|starving myself|restrict food|calories obsess|anorexia|bulimia/i.test(lowerText)) {
    detectedIssues.push({
      category: "eating_disorder",
      label: "Eating Concerns",
      description: "Disordered eating patterns.",
      severity: "high"
    });
  }

  // Chronic illness
  if (/chronic|illness|disease|condition|disability|diagnosis/i.test(lowerText) && /pain|living with|coping|managing/i.test(lowerText)) {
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
  career_frustration: {
    realityCheck: "The job market is genuinely challenging right now, and your frustration is completely valid. An 88% ATS score and getting shortlisted proves your qualifications are solid—this isn't about your abilities. The final interview stage is where subjective factors like 'culture fit' and interviewer bias often decide outcomes, which are largely outside your control.",
    insight: "Repeated rejection at the final stage can feel deeply personal, but it often reflects factors beyond your control: internal candidates, budget freezes, or simply interviewer preferences that have nothing to do with your worth. Your proactive approach of continuing to apply and build projects shows remarkable resilience. The gap between 'impressed with your skills' and 'not selected' is rarely about competence—it's often timing, politics, or luck.",
    script: "I'm in an active job search and experiencing the normal frustrations of the process. I'm qualified and I'm learning from each experience. The right opportunity is coming, and I'm doing everything in my power to be ready for it.",
    task: "After your next interview, write down three things you did well, regardless of outcome. This builds evidence against the 'not good enough' narrative that rejection creates. Also, reach out to one person in your network—not to ask for a job, but just to connect. Opportunities often come from unexpected places.",
    followUp: ["What patterns have you noticed in the feedback you're receiving?", "How are you taking care of yourself between applications and interviews?", "What would it look like to separate your self-worth from interview outcomes?"]
  },
  fog_manipulation: {
    realityCheck: "You are being subjected to emotional manipulation tactics designed to override your boundaries and better judgment. Your 'no' is a complete sentence, and the discomfort you feel is a natural response to having your autonomy pressured. The person using these tactics may not even be conscious of it—but that doesn't make it okay or mean you need to comply.",
    insight: "People who use FOG tactics often learned them as survival mechanisms in their own upbringing. Understanding this doesn't excuse the behavior, but it can help you respond without absorbing the guilt they're projecting onto you. Their emotional response to your boundary is their responsibility to manage, not yours to prevent by abandoning your own needs.",
    script: "I understand you have expectations, but I am not able to meet them right now. I'm happy to discuss alternatives that work for both of us.",
    task: "Write down 3 times you successfully held a boundary, no matter how small. Your ability to protect yourself is a muscle you've already used.",
    followUp: ["How long have these patterns been present?", "What would happen if you held your boundary?", "Who supports your right to say no?"]
  },
  anxiety: {
    realityCheck: "Your nervous system is responding to perceived threats, and while the anxiety feels completely overwhelming, it's your body's protective mechanism working overtime. The physical symptoms are real, but the catastrophic predictions your mind is making are not facts—they're worst-case scenarios that rarely materialize the way anxiety insists they will.",
    insight: "Anxiety tries to 'help' by preparing you for every possible disaster, but it can't distinguish between real danger and imagined threats. Acknowledge anxiety's intention to protect you while recognizing that not every anxious thought deserves your full attention. The goal isn't to eliminate anxiety—it's to respond to it without being controlled by it.",
    script: "I'm working through something difficult right now. I may need to step back from this situation until I feel more grounded.",
    task: "Practice the 5-4-3-2-1 grounding technique right now: Notice 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste.",
    followUp: ["When did you first start feeling this way?", "What does your body feel like when anxiety peaks?", "What would you do if the worst case happened?"]
  },
  depression: {
    realityCheck: "You are experiencing symptoms that suggest depression, and this is not a character flaw or personal weakness—it's a condition that responds to treatment. Your brain chemistry is affecting your perception, making everything feel heavier and more hopeless than it actually is. The exhaustion and emptiness are real, but depression's narrative that things will never improve is not the truth.",
    insight: "Depression lies convincingly. It tells you that you've always felt this way and always will—neither is true. It whispers that reaching out is pointless and that you're a burden—that's the illness talking, not reality. Small actions, even when you don't feel like them, can slowly shift your neurochemistry. You don't have to feel motivated to start; motivation often follows action.",
    script: "I'm not at my best right now, and I'm taking steps to address it. I appreciate your patience as I work through this.",
    task: "Do one small thing for your body today: drink a full glass of water, take a shower, or step outside for 2 minutes. Depression lies that it won't help—do it anyway.",
    followUp: ["When did you last feel 'like yourself'?", "Are there activities that bring even small moments of relief?", "Have you experienced this before? What helped?"]
  },
  relationship: {
    realityCheck: "Relationship conflicts often follow predictable patterns, and the same fight recurring means the real underlying issue hasn't been addressed. Both people contribute to relationship dynamics, but you can only control your own responses and choices. A healthy relationship requires mutual effort, respect, and willingness to understand each other's needs—not just yours.",
    insight: "When the same argument keeps happening, it's rarely about the surface topic. Underneath the fight about dishes or schedules is usually something deeper: feeling unheard, undervalued, or disrespected. Getting curious about what you each really need—not just what you're arguing about—can break the cycle. Ask yourself: what would actually feel like a win here?",
    script: "I want us to work through this, but I need us to approach it differently. Can we both commit to listening before responding?",
    task: "Write down what you actually need from this relationship—not what you think you should want, but what you genuinely need. Be honest with yourself first.",
    followUp: ["If this conflict was resolved, what would be different?", "What are you afraid would happen if you expressed your true feelings?", "What first attracted you to this person?"]
  },
  trauma: {
    realityCheck: "What happened to you was real, and its ongoing impact on you is completely valid. Trauma responses—hypervigilance, flashbacks, emotional numbness—are your brain's way of protecting you from similar harm in the future. These aren't signs of weakness or 'being dramatic'; they're evidence that you survived something that exceeded your capacity to cope at the time.",
    insight: "Trauma isn't just what happened to you—it's what happened inside you as a result. Your brain and body adapted to survive an overwhelming experience, and those adaptations may no longer serve you. Healing doesn't mean forgetting or 'getting over it.' It means your nervous system learning to recognize that the danger has passed and you are now safe.",
    script: "This is bringing up difficult feelings for me. I need to pause and take care of myself before continuing this conversation.",
    task: "Create a 'safety anchor': identify one person you can text, one object that comforts you, and one phrase you can repeat when triggered.",
    followUp: ["Are there specific triggers that bring up these feelings?", "Who knows about what happened?", "What do you need to feel safe right now?"]
  },
  stress: {
    realityCheck: "You are carrying more than is sustainable, and your body and mind are sending you warning signals that something needs to change. Chronic stress isn't a badge of honor or proof of your commitment—it's a serious threat to your physical and mental health. Burnout is not fixed by a vacation or a weekend off; it requires fundamental changes to how you're living and working.",
    insight: "Burnout develops slowly as you consistently give more than you're replenishing. Your body is telling you that something needs to be fundamentally different, not just temporarily paused. Ask yourself: what are you getting from continuing at this pace? Often it's avoiding something—a difficult conversation, an identity question, or a fear of not being enough if you slow down.",
    script: "I'm at capacity right now. I need to prioritize what's already on my plate before taking on anything new.",
    task: "Block 30 minutes in your calendar this week labeled 'Not Available.' Protect that time like it's a critical meeting—because it is.",
    followUp: ["What would have to change for your situation to feel manageable?", "When was the last time you truly rested?", "What are you sacrificing by continuing at this pace?"]
  },
  self_esteem: {
    realityCheck: "Comparison is a thief of joy, and you're measuring yourself against highlight reels while living your behind-the-scenes. Everyone's timeline is different, and the milestones you're using to judge yourself are often arbitrary markers that don't actually correlate with happiness or fulfillment. Your worth is not determined by external achievements.",
    insight: "The voice criticizing you often sounds like someone from your past—a parent, a teacher, a bully. Whose voice is it really? Recognizing the source can help you decide whether to keep listening. You internalized messages about your worth long ago, but you have the power now to question whether those messages were ever true or fair.",
    script: "I'm learning to trust my own timeline. I'm exactly where I need to be for my journey.",
    task: "Write 3 things you've accomplished that have nothing to do with external validation. Your wins count even if no one applauded.",
    followUp: ["Whose standards are you measuring yourself against?", "What would you say to a friend who described themselves this way?", "When you imagine 'success,' whose definition is it?"]
  },
  life_transition: {
    realityCheck: "Change is inherently stressful, even when it's positive or chosen. Feeling uncertain, scared, or nostalgic during major transitions is completely normal—it doesn't mean you're handling it wrong or that you made the wrong choice. Transitions are disorienting because your old identity is ending before your new one has fully formed.",
    insight: "Transitions involve grief—even for positive changes like a promotion or a wedding. You may be mourning your old identity, routines, or relationships while the new ones haven't fully formed yet. That in-between space is uncomfortable and confusing, but it's also where growth happens. Give yourself permission to not have it all figured out yet.",
    script: "I'm navigating a lot of change right now. I'm giving myself grace as I figure out my next steps.",
    task: "Make a 'letting go' list and a 'looking forward' list. Acknowledge both the grief and the possibility in this change.",
    followUp: ["What are you leaving behind that you'll miss?", "What excites you about this change?", "What would help you feel more grounded?"]
  },
  grief: {
    realityCheck: "Grief has no timeline, and the pressure to 'move on' or 'be over it' often comes from others' discomfort with your pain rather than any genuine understanding of loss. Your grief is not a problem to be solved or a stage to complete—it's a natural response to losing someone or something precious. There is no wrong way to grieve.",
    insight: "Grief isn't linear, and you don't 'complete' stages and move on. It comes in waves—some days manageable, others overwhelming—and that's not regression; that's simply how grief works. The goal isn't to stop grieving but to learn to carry the loss in a way that allows you to continue living. Your loved one becomes part of you, not someone you leave behind.",
    script: "I'm still processing my loss, and I'll do so at my own pace. I appreciate support, not timelines.",
    task: "Find one photo, song, or object that connects you to your loved one. Spend 5 minutes with it today—not to 'move on,' but to remember.",
    followUp: ["What do you wish people understood about your grief?", "Are there any rituals that have brought comfort?", "What would your loved one want you to know?"]
  },
  family_conflict: {
    realityCheck: "Family dynamics are complex, often rooted in generational patterns that have been playing out long before you were born. Setting boundaries with family doesn't mean you don't love them—it means you love yourself enough to protect your wellbeing. You can honor your family while also honoring your own needs and limits.",
    insight: "Family often knows exactly which buttons to push because they installed them. Recognizing these patterns is the first step to responding differently. You may have been assigned a role in your family—the peacekeeper, the scapegoat, the caretaker—that no longer serves you. You're allowed to renegotiate your role, even if others resist the change.",
    script: "I love you, and I also need to set boundaries for my own wellbeing. Both things can be true.",
    task: "Identify one boundary you need. Write it in a single sentence. You don't have to communicate it yet—just clarify it for yourself.",
    followUp: ["What role did you play in your family growing up?", "What boundary would make the biggest difference?", "What are you afraid of losing?"]
  },
  addiction: {
    realityCheck: "Addiction is a coping mechanism that has outlived its usefulness. It's not about willpower or moral failure—it's about addressing the underlying pain or emptiness that the substance or behavior was numbing. Recovery is possible, but it requires treating the root cause, not just eliminating the symptom.",
    insight: "Recovery isn't about white-knuckling through cravings—it's about building a life you don't want to escape from. What need is the addiction meeting that could be met in healthier ways? Often it's numbing pain, avoiding anxiety, or filling loneliness. Understanding the function helps you find alternatives that actually work.",
    script: "I'm working on making healthier choices. I need support, not judgment, as I figure this out.",
    task: "Notice your triggers today without acting on them. Just observe: 'I'm feeling the urge because ____.' Awareness is the first step.",
    followUp: ["What triggers the urge most strongly?", "What would your life look like without this behavior?", "What has prevented change in the past?"]
  },
  eating_disorder: {
    realityCheck: "Your relationship with food and your body is complex, and these patterns often developed as ways to cope with deeper issues—control, self-punishment, or numbing emotions. This isn't about vanity or attention-seeking; it's a serious condition that deserves compassionate treatment. Recovery is possible with proper support.",
    insight: "Disordered eating is rarely about food itself. It's often about control when other parts of life feel chaotic, punishment when you feel undeserving, or numbing when emotions are overwhelming. Understanding the underlying function is key to healing—not just changing behaviors, but addressing what's driving them.",
    script: "My relationship with my body is my own journey. I don't need advice—I need understanding.",
    task: "Eat one meal today without distraction. Notice the experience without judgment. This is about awareness, not perfection.",
    followUp: ["What does food represent to you beyond nutrition?", "When did your relationship with food become complicated?", "What would it mean to let go of this control?"]
  },
  anger: {
    realityCheck: "Anger is often a protective emotion that covers more vulnerable feelings like hurt, fear, or shame. It feels powerful because those underlying emotions feel too dangerous or vulnerable to express. Your anger is valid—it's usually signaling that a boundary has been crossed or a need isn't being met—but understanding what's beneath it is key to managing it.",
    insight: "Anger often arises when we feel threatened, disrespected, or powerless. Instead of suppressing it or letting it explode, get curious: what is the anger trying to protect? What would happen if you expressed the feeling underneath—the hurt, the fear, the sadness? Often, that's what actually needs to be communicated.",
    script: "I need to step away and calm down before I say something I don't mean. Let's revisit this when I'm regulated.",
    task: "Next time you feel anger rising, pause and ask: 'What am I really feeling underneath this?' Name that feeling.",
    followUp: ["What feeling usually comes right before the anger?", "Whose anger did you witness growing up?", "What would happen if you expressed the feeling underneath?"]
  },
  loneliness: {
    realityCheck: "Feeling lonely doesn't mean you're unlovable or fundamentally flawed. Connection requires vulnerability, and modern life makes meaningful relationships harder to build than ever before. Being around people isn't the same as feeling connected—you can feel desperately lonely in a crowd if none of those connections are genuine.",
    insight: "Loneliness is painful because humans are wired for connection—it's not weakness, it's biology. But building meaningful relationships takes time, vulnerability, and repeated contact. Quality matters far more than quantity; one truly understanding person can change everything. The first step is often the hardest: reaching out, even when loneliness says it's pointless.",
    script: "I'm working on building connections that feel meaningful to me. It's a process, and I'm taking it one step at a time.",
    task: "Reach out to one person today, even with a simple message. Connection starts with small steps.",
    followUp: ["What does meaningful connection look like to you?", "What prevents you from reaching out?", "When did you last feel truly understood?"]
  },
  identity: {
    realityCheck: "Exploring your identity is a sign of growth and self-awareness, not confusion or instability. Authenticity requires questioning what you were taught versus who you truly are. This process can feel destabilizing because you're essentially rebuilding your sense of self—but that's how growth works.",
    insight: "Identity isn't fixed—it evolves throughout life as you have new experiences and outgrow old narratives. The question isn't 'who am I?' but 'who am I becoming?' You don't need to have it all figured out. Give yourself permission to explore, experiment, and change your mind. The only 'wrong' identity is one you're forcing yourself into.",
    script: "I'm exploring who I really am. I ask for patience and acceptance as I figure this out.",
    task: "Write about a time you felt most authentically yourself. What were you doing? Who were you with? What felt true?",
    followUp: ["Who were you before the world told you who to be?", "What parts of yourself have you hidden?", "If you could live authentically, what would change?"]
  },
  perfectionism: {
    realityCheck: "Perfectionism is often rooted in fear—fear of rejection, failure, judgment, or not being enough. It masquerades as high standards, but it's really a protection against the pain of criticism. The exhausting pursuit of flawlessness comes at the cost of creativity, risk-taking, and often your mental health and relationships.",
    insight: "Behind perfectionism is often a child who learned that love, acceptance, or safety was conditional on performance. You internalized the message that mistakes were dangerous and that you had to be exceptional to be worthy. But you were worthy before you achieved anything—and you still are. Good enough is truly good enough.",
    script: "Done is better than perfect. I'm learning to accept 'good enough' as actually good enough.",
    task: "Intentionally do something 'imperfectly' today. Send an email without re-reading it 5 times. Notice how it feels.",
    followUp: ["What would happen if you made a mistake?", "Who first made you feel that you had to be perfect?", "What would 'good enough' actually look like?"]
  },
  emotional_regulation: {
    realityCheck: "Big emotions can feel overwhelming and out of control, but they are temporary states, not permanent conditions. You're not 'too much' or 'too sensitive'—you may just not have been taught healthy ways to process intense feelings. Emotions are information, not commands; you can learn to ride the waves rather than be drowned by them.",
    insight: "Intense emotions often have origins in unmet childhood needs. The intensity you feel now may be the child inside you finally having permission to express what was suppressed. Understanding this can help you respond with compassion rather than shame. You're not broken—you're finally feeling what was too dangerous to feel before.",
    script: "I'm feeling overwhelmed right now. I need a few minutes to collect myself before responding.",
    task: "Create an 'emotional first aid kit': list 3 things that soothe you (music, textures, scents) and have them accessible.",
    followUp: ["What happens in your body when emotions feel overwhelming?", "Were emotions welcomed or dismissed in your family?", "What do you do when you feel out of control?"]
  },
  codependency: {
    realityCheck: "Your worth is not determined by how much you sacrifice for others or how well you meet their needs. Putting yourself last isn't selfless—it's self-abandonment that eventually leads to resentment, exhaustion, and loss of self. Healthy relationships involve interdependence and mutual care, not one person disappearing to serve another.",
    insight: "Codependency often develops when you learned early that your value came from what you could do for others, not who you are. Somewhere you got the message that your needs were inconvenient or that love required losing yourself. Unlearning this means risking the discomfort of setting limits—and discovering that healthy relationships can survive your 'no.'",
    script: "I care about you, and I also need to take care of myself. My needs matter too.",
    task: "Practice saying 'I'll think about it' instead of immediately saying yes. Buy yourself time to check in with your own needs.",
    followUp: ["What do you get from putting others first?", "What would happen if you said no?", "When did you first learn your needs were less important?"]
  },
  chronic_illness: {
    realityCheck: "Living with a chronic condition is exhausting in ways that healthy people often can't see or understand. You're managing symptoms, treatments, uncertainty, and the grief of what you've lost—all while navigating a world designed for the healthy. Your mental health matters as much as your physical health, and both deserve care.",
    insight: "Invisible illness is doubly exhausting: managing the condition AND managing others' skepticism or disbelief. You may feel pressure to 'prove' your struggle or guilt for 'not being sick enough.' Your experience is valid even when others can't see it. Chronic illness changes everything, and grieving what you've lost is a necessary part of adapting to what is.",
    script: "My condition is real, even if you can't see it. I need accommodation, not skepticism.",
    task: "Write a letter to your body—not with frustration, but with appreciation for what it's managing every day.",
    followUp: ["How has your condition changed how you see yourself?", "What support do you have—and what do you need?", "What do you wish others understood?"]
  },
  body_image: {
    realityCheck: "Your body is the least interesting thing about you, yet we live in a culture that constantly tells you otherwise. The standards you're measuring yourself against are often unrealistic, constantly changing, and designed to make you feel inadequate so you'll buy things. Your worth has nothing to do with your appearance.",
    insight: "The relationship with your body is the longest relationship of your life. The voice criticizing your appearance often isn't yours—it's the internalized voice of media, peers, or family members. Working toward neutrality—if not love—is a worthy goal. You don't have to love your body to treat it with respect and kindness.",
    script: "Comments about my body aren't helpful. I'd appreciate if we could talk about something else.",
    task: "Identify 3 things your body can DO (not how it looks). Thank your legs for carrying you, your hands for creating, your heart for beating.",
    followUp: ["When did you first become aware of your body negatively?", "Whose voice do you hear when you criticize your appearance?", "What would change if you accepted your body as it is?"]
  }
};
