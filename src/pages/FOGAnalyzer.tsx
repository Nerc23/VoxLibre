import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, AlertTriangle, Heart, Scale, Send, Loader2, Sparkles, Copy, Check, RefreshCw, Brain, MessageCircle, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";

// Issue categories the analyzer can detect
type IssueCategory = 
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

interface DetectedIssue {
  category: IssueCategory;
  label: string;
  description: string;
  severity: "low" | "moderate" | "high";
}

interface AnalysisResult {
  realityCheck: string;
  detectedIssues: DetectedIssue[];
  fogDetection?: {
    fear: string | null;
    obligation: string | null;
    guilt: string | null;
  };
  therapeuticInsight: string;
  followUpQuestions: string[];
  bigAgeScript: string;
  actionableTask: string;
}

// Expanded sample scenarios covering various therapeutic issues
const sampleScenarios = [
  {
    title: "Family Manipulation",
    text: "Mom: You need to come home this weekend. Your sister needs help with the baby.\nMe: I have work commitments.\nMom: Yooooh. After everything we've done for you. You're so selfish. We'll remember this.",
  },
  {
    title: "Work Anxiety",
    text: "I've been putting off this presentation for weeks. Every time I think about it, my chest gets tight and I can't breathe. What if I mess up? What if everyone sees I'm a fraud? I've been calling in sick to avoid it.",
  },
  {
    title: "Feeling Behind",
    text: "All my friends are getting married, buying houses, having kids. I'm 32 and still figuring out my career. I should be further along by now. Everyone else seems to have it together except me.",
  },
  {
    title: "Relationship Strain",
    text: "My partner and I keep having the same fight over and over. They say I never listen, but I feel like I'm always the one compromising. I don't know if this is normal or if we're just not compatible anymore.",
  },
  {
    title: "Burnout & Exhaustion",
    text: "I can't remember the last time I felt excited about anything. Work is draining, I have no energy for friends, and even my hobbies feel like chores. I'm just going through the motions every day.",
  },
  {
    title: "Grief & Loss",
    text: "It's been 8 months since Dad passed. Everyone says I should be 'moving on' but some days I can barely get out of bed. I feel guilty when I laugh. People keep telling me he'd want me to be happy but I just feel empty.",
  },
];

export default function FOGAnalyzer() {
  const [inputText, setInputText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [copiedScript, setCopiedScript] = useState(false);

  const handleAnalyze = async () => {
    if (!inputText.trim()) return;
    
    setIsAnalyzing(true);
    
    // Simulate AI analysis (will be replaced with actual API call)
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Analyze text to determine issue type
    const analysisResult = analyzeText(inputText);
    setResult(analysisResult);
    
    setIsAnalyzing(false);
  };

  // Demo analysis function - detects issues based on keywords and patterns
  const analyzeText = (text: string): AnalysisResult => {
    const lowerText = text.toLowerCase();
    const detectedIssues: DetectedIssue[] = [];
    let fogDetection: AnalysisResult["fogDetection"] = undefined;

    // FOG Detection
    const hasFear = /threat|remember this|consequences|you'll regret|watch out/i.test(text);
    const hasObligation = /after everything|you owe|family duty|sacrifice|should|have to/i.test(text);
    const hasGuilt = /selfish|ungrateful|bad person|yooooh|ao|disappointed|ashamed/i.test(text);

    if (hasFear || hasObligation || hasGuilt) {
      detectedIssues.push({
        category: "fog_manipulation",
        label: "Emotional Manipulation (FOG)",
        description: "Fear, Obligation, and Guilt tactics detected in this communication.",
        severity: "high"
      });
      fogDetection = {
        fear: hasFear ? "Implicit threats or fear of consequences are being used to control your behavior." : null,
        obligation: hasObligation ? "Appeals to duty, sacrifice, or 'owing' someone are creating false obligations." : null,
        guilt: hasGuilt ? "Language designed to make you feel like a 'bad person' for having boundaries." : null,
      };
    }

    // Anxiety Detection
    if (/anxious|panic|can't breathe|chest tight|worry|what if|dread|nervous|afraid|scared|overwhelm/i.test(lowerText)) {
      detectedIssues.push({
        category: "anxiety",
        label: "Anxiety Patterns",
        description: "Signs of anxiety, worry, or panic responses identified.",
        severity: /panic|can't breathe|chest tight/i.test(lowerText) ? "high" : "moderate"
      });
    }

    // Depression Detection
    if (/depressed|hopeless|empty|no energy|can't get out of bed|no motivation|numb|worthless|going through the motions/i.test(lowerText)) {
      detectedIssues.push({
        category: "depression",
        label: "Depression Indicators",
        description: "Signs of low mood, hopelessness, or lack of motivation detected.",
        severity: "high"
      });
    }

    // Self-esteem Issues
    if (/not good enough|fraud|imposter|inadequate|failure|behind|everyone else|compared to|should be/i.test(lowerText)) {
      detectedIssues.push({
        category: "self_esteem",
        label: "Self-Worth Concerns",
        description: "Patterns of negative self-comparison and feelings of inadequacy.",
        severity: "moderate"
      });
    }

    // Relationship Issues
    if (/partner|relationship|same fight|not compatible|divorce|break up|trust issues|communication/i.test(lowerText)) {
      detectedIssues.push({
        category: "relationship",
        label: "Relationship Challenges",
        description: "Relationship dynamics and communication patterns need attention.",
        severity: "moderate"
      });
    }

    // Burnout/Stress
    if (/burnout|exhausted|drained|no energy|overwhelmed|too much|can't cope|stress|overwork/i.test(lowerText)) {
      detectedIssues.push({
        category: "stress",
        label: "Burnout & Stress",
        description: "Signs of chronic stress, exhaustion, or burnout patterns.",
        severity: /burnout|exhausted|can't cope/i.test(lowerText) ? "high" : "moderate"
      });
    }

    // Grief
    if (/grief|loss|passed|died|death|mourning|miss them|moving on|funeral/i.test(lowerText)) {
      detectedIssues.push({
        category: "grief",
        label: "Grief & Bereavement",
        description: "Processing loss and navigating the grief journey.",
        severity: "high"
      });
    }

    // Perfectionism
    if (/perfect|flawless|mistake|mess up|failure|not good enough|high standards/i.test(lowerText)) {
      detectedIssues.push({
        category: "perfectionism",
        label: "Perfectionism",
        description: "Unrealistic standards and fear of making mistakes.",
        severity: "moderate"
      });
    }

    // Loneliness
    if (/lonely|alone|isolated|no friends|disconnected|no one understands/i.test(lowerText)) {
      detectedIssues.push({
        category: "loneliness",
        label: "Loneliness & Isolation",
        description: "Feelings of disconnection and lack of meaningful relationships.",
        severity: "moderate"
      });
    }

    // Default if nothing detected
    if (detectedIssues.length === 0) {
      detectedIssues.push({
        category: "stress",
        label: "General Distress",
        description: "General emotional distress that may benefit from exploration.",
        severity: "low"
      });
    }

    // Generate contextual responses based on primary issue
    const primaryIssue = detectedIssues[0];
    
    return {
      realityCheck: generateRealityCheck(primaryIssue, text),
      detectedIssues,
      fogDetection,
      therapeuticInsight: generateTherapeuticInsight(primaryIssue),
      followUpQuestions: generateFollowUpQuestions(primaryIssue),
      bigAgeScript: generateBigAgeScript(primaryIssue, text),
      actionableTask: generateActionableTask(primaryIssue),
    };
  };

  const generateRealityCheck = (issue: DetectedIssue, text: string): string => {
    const checks: Record<IssueCategory, string> = {
      fog_manipulation: "You are being subjected to emotional manipulation tactics. Your boundaries are valid, and 'no' is a complete sentence. The discomfort you feel is a natural response to unfair pressure.",
      anxiety: "Your nervous system is responding to perceived threats. While the anxiety feels overwhelming, it's your body's protective mechanism working overtime. The fears may feel real, but they are not facts.",
      depression: "You are experiencing symptoms that suggest depression. This is not a character flaw or weakness—it's a medical condition that responds to treatment. Your feelings are valid, but they don't define your reality.",
      relationship: "Relationship conflicts often have patterns. Both people contribute to dynamics, but you can only control your own responses. Healthy relationships require mutual effort and respect.",
      trauma: "What happened to you was real and its impact on you is valid. Trauma responses are your brain's way of protecting you. Healing is possible, and you deserve support.",
      stress: "You are carrying more than is sustainable. Chronic stress affects your body, mind, and relationships. Burnout is not a badge of honor—it's a warning sign that needs attention.",
      self_esteem: "Comparison is a thief of joy. Everyone's timeline is different, and social media shows highlight reels, not reality. Your worth is not measured by external milestones.",
      life_transition: "Change is inherently stressful, even positive change. Feeling uncertain during transitions is normal. You don't need to have everything figured out immediately.",
      grief: "Grief has no timeline. The pressure to 'move on' often comes from others' discomfort with your pain. Your process is your own, and there's no wrong way to grieve.",
      family_conflict: "Family dynamics are complex and often rooted in generational patterns. Setting boundaries with family doesn't mean you don't love them—it means you love yourself too.",
      addiction: "Addiction is a coping mechanism that has outlived its usefulness. It's not about willpower—it's about addressing underlying pain and finding healthier outlets.",
      eating_disorder: "Your relationship with food and your body is complex. These patterns often develop as ways to cope with deeper issues. Recovery is possible with proper support.",
      anger: "Anger is often a protective emotion covering more vulnerable feelings like hurt, fear, or shame. Understanding what's underneath the anger is key to managing it.",
      loneliness: "Feeling lonely doesn't mean you're unlovable or broken. Connection requires vulnerability, and modern life makes meaningful relationships harder to build.",
      identity: "Exploring your identity is a sign of growth, not confusion. Authenticity requires questioning what you were taught versus who you truly are.",
      perfectionism: "Perfectionism is often rooted in fear—fear of rejection, failure, or not being enough. Good enough is often truly good enough.",
      emotional_regulation: "Intense emotions can feel overwhelming, but they are temporary states, not permanent conditions. You can learn to ride the waves rather than be drowned by them.",
      codependency: "Your worth is not determined by how much you sacrifice for others. Healthy relationships involve interdependence, not losing yourself.",
      chronic_illness: "Living with chronic conditions is exhausting in ways others may not see. Your mental health matters as much as your physical health.",
      body_image: "Your body is the least interesting thing about you. The cultural standards you're measuring yourself against are often unrealistic and constantly changing.",
    };
    return checks[issue.category] || checks.stress;
  };

  const generateTherapeuticInsight = (issue: DetectedIssue): string => {
    const insights: Record<IssueCategory, string> = {
      fog_manipulation: "People who use FOG tactics often learned them as survival mechanisms. Understanding this doesn't excuse the behavior, but it helps you respond without absorbing the guilt.",
      anxiety: "Anxiety often tries to 'help' by preparing you for worst-case scenarios. Acknowledge the anxiety's intention while recognizing that not every thought deserves your full attention.",
      depression: "Depression lies. It tells you that you've always felt this way and always will. Neither is true. Small actions, even when you don't feel like them, can slowly shift your neurochemistry.",
      relationship: "The same argument recurring means the real issue hasn't been addressed. Often it's not about the surface topic but about feeling heard, valued, or respected.",
      trauma: "Trauma isn't what happened to you—it's what happened inside you as a result. Your brain adapted to survive. Now it may need help recognizing that the danger has passed.",
      stress: "Burnout isn't fixed by a vacation—it requires systemic change. Your body is telling you something needs to be fundamentally different, not just temporarily paused.",
      self_esteem: "The voice criticizing you often sounds like someone from your past. Whose voice is it really? Recognizing the source can help you choose whether to keep listening.",
      life_transition: "Transitions involve grief—even for positive changes. You may be mourning your old identity while the new one hasn't fully formed yet. That in-between space is uncomfortable but normal.",
      grief: "Grief isn't linear. You don't 'complete' stages and move on. It comes in waves, and some days will be harder than others for no apparent reason. That's not regression—it's the nature of loss.",
      family_conflict: "Family often knows exactly which buttons to push because they installed them. Recognizing these patterns is the first step to responding differently.",
      addiction: "Recovery isn't about willpower—it's about building a life you don't want to escape from. What need is the addiction meeting that could be met in healthier ways?",
      eating_disorder: "Disordered eating is rarely about food. It's often about control, self-punishment, or numbing. Understanding the underlying function is key to healing.",
      anger: "Anger often arises when a boundary has been crossed or a need isn't being met. Instead of suppressing it, get curious: what is the anger trying to protect?",
      loneliness: "Being around people isn't the same as feeling connected. Quality matters more than quantity. One truly understanding person can change everything.",
      identity: "Identity isn't fixed—it evolves throughout life. The question isn't 'who am I?' but 'who am I becoming?' Give yourself permission to explore.",
      perfectionism: "Behind perfectionism is often a child who learned that love was conditional on performance. You were worthy before you achieved anything—and you still are.",
      emotional_regulation: "Big emotions often have origins in unmet childhood needs. The intensity you feel now may be the child inside you finally having permission to express what was suppressed.",
      codependency: "Putting yourself last isn't selfless—it's self-abandonment. You cannot pour from an empty cup, and your needs matter as much as anyone else's.",
      chronic_illness: "Invisible illness is doubly exhausting: managing the condition AND managing others' disbelief. Your experience is valid even when others can't see it.",
      body_image: "The relationship with your body is the longest relationship of your life. Working toward neutrality—if not love—is a worthy goal.",
    };
    return insights[issue.category] || insights.stress;
  };

  const generateFollowUpQuestions = (issue: DetectedIssue): string[] => {
    const questions: Record<IssueCategory, string[]> = {
      fog_manipulation: [
        "How long have these patterns been present in this relationship?",
        "What would happen if you held your boundary? What's the worst-case scenario?",
        "Who in your life supports your right to say no?"
      ],
      anxiety: [
        "When did you first start feeling this way? Can you trace it to a specific event?",
        "What does your body feel like when the anxiety peaks?",
        "If the worst-case scenario happened, what would you do? How would you cope?"
      ],
      depression: [
        "When was the last time you remember feeling 'like yourself'?",
        "Are there any activities that bring even small moments of relief or pleasure?",
        "Have you experienced depression before? What helped then?"
      ],
      relationship: [
        "If this conflict was resolved, what would be different?",
        "What are you afraid would happen if you expressed your true feelings?",
        "What first attracted you to this person? Is that quality still present?"
      ],
      trauma: [
        "Are there specific triggers that bring up these memories or feelings?",
        "Who knows about what happened? How have they responded?",
        "What do you need to feel safe right now?"
      ],
      stress: [
        "What would have to change for your situation to feel manageable?",
        "What are you getting from continuing at this pace? What are you sacrificing?",
        "When was the last time you truly rested—not just stopped working?"
      ],
      self_esteem: [
        "Whose standards are you measuring yourself against?",
        "What would you say to a friend who described themselves the way you describe yourself?",
        "When you imagine 'succeeding,' what does that actually look like? Whose definition is it?"
      ],
      life_transition: [
        "What are you leaving behind that you'll miss?",
        "What excites you—even a little—about this change?",
        "What would help you feel more grounded during this uncertain time?"
      ],
      grief: [
        "What do you wish people understood about your grief?",
        "Are there any grief rituals or practices that have brought comfort?",
        "What would your loved one want you to know right now?"
      ],
      family_conflict: [
        "What role did you play in your family growing up? Are you still playing it?",
        "What boundary would make the biggest difference in your peace?",
        "What are you afraid of losing if you changed how you relate to your family?"
      ],
      addiction: [
        "What feelings or situations trigger the urge most strongly?",
        "What would your life look like without this behavior?",
        "What has prevented change in the past?"
      ],
      eating_disorder: [
        "What does food or eating represent to you beyond nutrition?",
        "When did your relationship with food first become complicated?",
        "What would it mean to let go of this control?"
      ],
      anger: [
        "What feeling usually comes right before the anger?",
        "Whose anger did you witness growing up? How was it handled?",
        "What would happen if you expressed the feeling underneath the anger instead?"
      ],
      loneliness: [
        "What does meaningful connection look like to you?",
        "What prevents you from reaching out to others?",
        "When was the last time you felt truly understood by someone?"
      ],
      identity: [
        "Who were you before the world told you who to be?",
        "What parts of yourself have you hidden to be accepted?",
        "If you could live authentically without consequences, what would change?"
      ],
      perfectionism: [
        "What would happen if you made a mistake? What's the fear underneath?",
        "Who first made you feel that you had to be perfect to be loved?",
        "What would 'good enough' actually look like?"
      ],
      emotional_regulation: [
        "What happens in your body when emotions feel overwhelming?",
        "Were emotions welcomed or dismissed in your family growing up?",
        "What do you do when you feel out of control emotionally?"
      ],
      codependency: [
        "What do you get from putting others' needs first?",
        "What would happen if you said no?",
        "When did you first learn that your needs were less important?"
      ],
      chronic_illness: [
        "How has your condition changed how you see yourself?",
        "What support do you have—and what support do you need?",
        "What do you wish others understood about living with this?"
      ],
      body_image: [
        "When did you first become aware of your body in a negative way?",
        "Whose voice do you hear when you criticize your appearance?",
        "What would change if you accepted your body as it is today?"
      ],
    };
    return questions[issue.category] || questions.stress;
  };

  const generateBigAgeScript = (issue: DetectedIssue, text: string): string => {
    const scripts: Record<IssueCategory, string> = {
      fog_manipulation: "I understand you have expectations, but I am not able to meet them right now. I'm happy to discuss alternatives that work for both of us.",
      anxiety: "I'm working through something difficult right now. I may need to step back from this situation until I feel more grounded.",
      depression: "I'm not at my best right now, and I'm taking steps to address it. I appreciate your patience as I work through this.",
      relationship: "I want us to work through this, but I need us to approach it differently. Can we both commit to listening before responding?",
      trauma: "This is bringing up difficult feelings for me. I need to pause and take care of myself before continuing this conversation.",
      stress: "I'm at capacity right now. I need to prioritize what's already on my plate before taking on anything new.",
      self_esteem: "I'm learning to trust my own timeline. I'm exactly where I need to be for my journey.",
      life_transition: "I'm navigating a lot of change right now. I'm giving myself grace as I figure out my next steps.",
      grief: "I'm still processing my loss, and I'll do so at my own pace. I appreciate support, not timelines.",
      family_conflict: "I love you, and I also need to set boundaries for my own wellbeing. Both things can be true.",
      addiction: "I'm working on making healthier choices. I need support, not judgment, as I figure this out.",
      eating_disorder: "My relationship with my body is my own journey. I don't need advice—I need understanding.",
      anger: "I need to step away and calm down before I say something I don't mean. Let's revisit this when I'm regulated.",
      loneliness: "I'm working on building connections that feel meaningful to me. It's a process, and I'm taking it one step at a time.",
      identity: "I'm exploring who I really am. I ask for patience and acceptance as I figure this out.",
      perfectionism: "Done is better than perfect. I'm learning to accept 'good enough' as actually good enough.",
      emotional_regulation: "I'm feeling overwhelmed right now. I need a few minutes to collect myself before responding.",
      codependency: "I care about you, and I also need to take care of myself. My needs matter too.",
      chronic_illness: "My condition is real, even if you can't see it. I need accommodation, not skepticism.",
      body_image: "Comments about my body aren't helpful. I'd appreciate if we could talk about something else.",
    };
    return scripts[issue.category] || scripts.stress;
  };

  const generateActionableTask = (issue: DetectedIssue): string => {
    const tasks: Record<IssueCategory, string> = {
      fog_manipulation: "Write down 3 times you successfully held a boundary, no matter how small. Your ability to protect yourself is a muscle you've already used.",
      anxiety: "Practice the 5-4-3-2-1 grounding technique: Notice 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste. Do it now.",
      depression: "Do one small thing for your body today: drink water, take a shower, or step outside for 2 minutes. Depression lies that it won't help—do it anyway.",
      relationship: "Write down what you actually need from this relationship (not what you think you should want). Be honest with yourself first.",
      trauma: "Create a 'safety anchor': identify one person you can text, one object that comforts you, and one phrase you can repeat when triggered.",
      stress: "Block 30 minutes in your calendar this week labeled 'Not Available.' Protect that time like it's a critical meeting—because it is.",
      self_esteem: "Write 3 things you've accomplished that have nothing to do with external validation. Your wins count even if no one applauded.",
      life_transition: "Make a 'letting go' list and a 'looking forward' list. Acknowledge both the grief and the possibility in this change.",
      grief: "Find one photo, song, or object that connects you to your loved one. Spend 5 minutes with it today—not to 'move on,' but to remember.",
      family_conflict: "Identify one boundary you need to set. Write it down in a single sentence. You don't have to communicate it yet—just clarify it for yourself.",
      addiction: "Notice your triggers today without acting on them. Just observe: 'I'm feeling the urge because ____.' Awareness is the first step.",
      eating_disorder: "Eat one meal today without distraction. Notice the experience without judgment. This is about awareness, not perfection.",
      anger: "Next time you feel anger rising, pause and ask: 'What am I really feeling underneath this?' Name that feeling.",
      loneliness: "Reach out to one person today, even with a simple message. Connection starts with small steps.",
      identity: "Write about a time you felt most authentically yourself. What were you doing? Who were you with? What felt true?",
      perfectionism: "Intentionally do something 'imperfectly' today. Send an email without re-reading it 5 times. Notice how it feels.",
      emotional_regulation: "Create an 'emotional first aid kit': list 3 things that soothe you (music, textures, scents) and have them accessible.",
      codependency: "Practice saying 'I'll think about it' instead of immediately saying yes. Buy yourself time to check in with your own needs.",
      chronic_illness: "Write a letter to your body—not with frustration, but with appreciation for what it's managing every day.",
      body_image: "Identify 3 things your body can DO (not how it looks). Thank your legs for carrying you, your hands for creating, your heart for beating.",
    };
    return tasks[issue.category] || tasks.stress;
  };

  const handleCopyScript = () => {
    if (result?.bigAgeScript) {
      navigator.clipboard.writeText(result.bigAgeScript);
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 2000);
    }
  };

  const handleReset = () => {
    setInputText("");
    setResult(null);
  };

  const loadSample = (text: string) => {
    setInputText(text);
    setResult(null);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-2xl mx-auto mb-12"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-soft text-primary text-sm font-medium mb-4">
              <Shield className="w-4 h-4" />
              FOG Analyzer
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              Detect Emotional Manipulation
            </h1>
            <p className="text-muted-foreground">
              Paste a conversation, message, or describe a situation. Our AI will identify 
              Fear, Obligation, and Guilt patterns and provide you with an objective reality check.
            </p>
          </motion.div>

          <div className="max-w-4xl mx-auto">
            {/* Sample Scenarios */}
            {!result && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mb-6"
              >
                <p className="text-sm text-muted-foreground mb-3">Try a sample scenario:</p>
                <div className="flex flex-wrap gap-2">
                  {sampleScenarios.map((scenario) => (
                    <Button
                      key={scenario.title}
                      variant="outline"
                      size="sm"
                      onClick={() => loadSample(scenario.text)}
                      className="text-xs"
                    >
                      {scenario.title}
                    </Button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Input Area */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="relative"
            >
              <Textarea
                placeholder="Paste the conversation or describe your situation here..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="min-h-[200px] resize-none text-base bg-card border-border/50"
                disabled={isAnalyzing}
              />
              
              <div className="flex items-center justify-between mt-4">
                <p className="text-sm text-muted-foreground">
                  {inputText.length} characters
                </p>
                <div className="flex gap-2">
                  {result && (
                    <Button variant="outline" onClick={handleReset}>
                      <RefreshCw className="w-4 h-4 mr-2" />
                      New Analysis
                    </Button>
                  )}
                  <Button 
                    onClick={handleAnalyze} 
                    disabled={!inputText.trim() || isAnalyzing}
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Analyze
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </motion.div>

            {/* Results */}
            <AnimatePresence mode="wait">
              {result && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="mt-8 space-y-6"
                >
                  {/* Reality Check */}
                  <ResultCard
                    icon={<Scale className="w-5 h-5" />}
                    title="The Reality Check"
                    iconBg="bg-secondary"
                    iconColor="text-secondary-deep"
                  >
                    <p className="text-foreground leading-relaxed">{result.realityCheck}</p>
                  </ResultCard>

                  {/* Detected Issues */}
                  <ResultCard
                    icon={<Brain className="w-5 h-5" />}
                    title="Issues Identified"
                    iconBg="bg-primary-soft"
                    iconColor="text-primary"
                  >
                    <div className="space-y-3">
                      {result.detectedIssues.map((issue, index) => (
                        <div key={index} className="flex items-start gap-3">
                          <span className={cn(
                            "px-2 py-1 text-xs font-semibold rounded-lg border uppercase tracking-wide flex-shrink-0",
                            issue.severity === "high" ? "bg-fog-fear/10 text-fog-fear border-fog-fear/20" :
                            issue.severity === "moderate" ? "bg-warning/10 text-warning border-warning/20" :
                            "bg-muted text-muted-foreground border-border"
                          )}>
                            {issue.severity}
                          </span>
                          <div>
                            <p className="font-medium text-foreground">{issue.label}</p>
                            <p className="text-sm text-muted-foreground">{issue.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ResultCard>

                  {/* FOG Detection (only if present) */}
                  {result.fogDetection && (result.fogDetection.fear || result.fogDetection.obligation || result.fogDetection.guilt) && (
                    <ResultCard
                      icon={<AlertTriangle className="w-5 h-5" />}
                      title="FOG Detection"
                      iconBg="bg-warning/10"
                      iconColor="text-warning"
                    >
                      <div className="space-y-4">
                        {result.fogDetection.fear && (
                          <FogItem type="fear" label="Fear" content={result.fogDetection.fear} />
                        )}
                        {result.fogDetection.obligation && (
                          <FogItem type="obligation" label="Obligation" content={result.fogDetection.obligation} />
                        )}
                        {result.fogDetection.guilt && (
                          <FogItem type="guilt" label="Guilt" content={result.fogDetection.guilt} />
                        )}
                      </div>
                    </ResultCard>
                  )}

                  {/* Therapeutic Insight */}
                  <ResultCard
                    icon={<MessageCircle className="w-5 h-5" />}
                    title="Deeper Insight"
                    iconBg="bg-fog-guilt/10"
                    iconColor="text-fog-guilt"
                  >
                    <p className="text-foreground leading-relaxed">{result.therapeuticInsight}</p>
                  </ResultCard>

                  {/* Follow-up Questions */}
                  <ResultCard
                    icon={<HelpCircle className="w-5 h-5" />}
                    title="Questions to Explore"
                    iconBg="bg-muted"
                    iconColor="text-muted-foreground"
                  >
                    <ul className="space-y-2">
                      {result.followUpQuestions.map((question, index) => (
                        <li key={index} className="flex items-start gap-2 text-muted-foreground">
                          <span className="text-primary mt-1">•</span>
                          <span>{question}</span>
                        </li>
                      ))}
                    </ul>
                  </ResultCard>

                  {/* Big Age Script */}
                  <ResultCard
                    icon={<Sparkles className="w-5 h-5" />}
                    title="Your Big Age Script"
                    iconBg="bg-primary-soft"
                    iconColor="text-primary"
                    action={
                      <Button variant="ghost" size="sm" onClick={handleCopyScript}>
                        {copiedScript ? (
                          <Check className="w-4 h-4 text-success" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </Button>
                    }
                  >
                    <p className="text-foreground leading-relaxed font-medium">
                      "{result.bigAgeScript}"
                    </p>
                  </ResultCard>

                  {/* Actionable Task */}
                  <ResultCard
                    icon={<Heart className="w-5 h-5" />}
                    title="Actionable Task"
                    iconBg="bg-success/10"
                    iconColor="text-success"
                  >
                    <p className="text-foreground leading-relaxed">{result.actionableTask}</p>
                  </ResultCard>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function ResultCard({
  icon,
  title,
  iconBg,
  iconColor,
  action,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  iconBg: string;
  iconColor: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-2xl bg-card border border-border/50 shadow-soft"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", iconBg)}>
            <span className={iconColor}>{icon}</span>
          </div>
          <h3 className="font-display text-lg font-semibold text-foreground">{title}</h3>
        </div>
        {action}
      </div>
      {children}
    </motion.div>
  );
}

function FogItem({ type, label, content }: { type: "fear" | "obligation" | "guilt"; label: string; content: string }) {
  const colors = {
    fear: "bg-fog-fear/10 text-fog-fear border-fog-fear/20",
    obligation: "bg-fog-obligation/10 text-fog-obligation border-fog-obligation/20",
    guilt: "bg-fog-guilt/10 text-fog-guilt border-fog-guilt/20",
  };

  return (
    <div className="flex gap-3">
      <span className={cn("px-2 py-1 text-xs font-semibold rounded-lg border uppercase tracking-wide flex-shrink-0", colors[type])}>
        {label}
      </span>
      <p className="text-muted-foreground text-sm leading-relaxed">{content}</p>
    </div>
  );
}
