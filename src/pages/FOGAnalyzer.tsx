import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, AlertTriangle, Heart, Scale, Send, Loader2, Sparkles, Copy, Check, RefreshCw, Brain, MessageCircle, HelpCircle, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { detectIssues, therapeuticResponses, type DetectedIssue, type IssueCategory } from "@/lib/issueAnalysis";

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
  originalInput: string;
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
    title: "Job Search Frustration",
    text: "Job applications just can not get it right. My ATS score for my resume is 88, I get shortlisted but I just can't seem to get the final offer. I'm told by the hiring teams just how impressed they are with my skills and experience but for some reason I'm not getting selected. Really trying to get my mind off it by submitting more applications, learning and creating projects.",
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
];

export default function FOGAnalyzer() {
  const navigate = useNavigate();
  const [inputText, setInputText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [copiedScript, setCopiedScript] = useState(false);

  const handleAnalyze = async () => {
    if (!inputText.trim()) return;
    
    setIsAnalyzing(true);
    
    try {
      // Try to use AI analysis via edge function
      const { data, error } = await supabase.functions.invoke("analyze-issue", {
        body: { text: inputText.trim() }
      });

      if (error) {
        console.error("Edge function error:", error);
        throw error;
      }

      if (data?.success && data?.analysis) {
        const ai = data.analysis;
        
        // Build detected issues from AI response
        const aiIssues: DetectedIssue[] = ai.detectedIssues?.map((issue: any) => ({
          category: issue.category as IssueCategory,
          label: issue.label,
          description: issue.description,
          severity: issue.severity || "moderate",
        })) || detectIssues(inputText);

        // Check for FOG patterns
        const hasFear = /threat|remember this|consequences|you'll regret|watch out/i.test(inputText);
        const hasObligation = /after everything|you owe|family duty|sacrifice/i.test(inputText);
        const hasGuilt = /selfish|ungrateful|bad person|yooooh|ao|disappointed|ashamed/i.test(inputText);

        const fogDetection = (hasFear || hasObligation || hasGuilt) ? {
          fear: hasFear ? "Implicit threats or fear of consequences are being used to control your behavior." : null,
          obligation: hasObligation ? "Appeals to duty, sacrifice, or 'owing' someone are creating false obligations." : null,
          guilt: hasGuilt ? "Language designed to make you feel like a 'bad person' for having boundaries." : null,
        } : undefined;

        setResult({
          realityCheck: ai.realityCheck || "Your feelings are valid and deserve attention. Let's explore what's really happening here.",
          detectedIssues: aiIssues,
          fogDetection,
          therapeuticInsight: ai.deeperInsight || ai.insight || "Take time to reflect on your feelings. Understanding patterns is the first step to change.",
          followUpQuestions: ai.followUpQuestions || ["What emotions come up when you think about this?", "How long have you been feeling this way?", "What would help you feel better?"],
          bigAgeScript: ai.bigAgeScript || ai.script || "I'm taking time to understand my feelings and respond thoughtfully rather than reactively.",
          actionableTask: ai.actionableTask || ai.task || "Take 5 minutes today to write down what you're feeling without judgment.",
          originalInput: inputText,
        });

        // Log activity
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            await supabase.from("activity_log").insert({
              user_id: user.id,
              activity_type: "analysis",
              description: `Issue Analysis: ${aiIssues[0]?.label || "General concern"}`,
            });
          }
        } catch (logErr) {
          console.error("Activity log error:", logErr);
        }
      } else {
        throw new Error("Invalid AI response");
      }
    } catch (err) {
      console.error("Analysis error:", err);
      
      // Fallback to local analysis
      const detectedIssues = detectIssues(inputText);
      const primaryIssue = detectedIssues[0];
      const response = primaryIssue ? therapeuticResponses[primaryIssue.category] : null;

      const hasFear = /threat|remember this|consequences|you'll regret|watch out/i.test(inputText);
      const hasObligation = /after everything|you owe|family duty|sacrifice/i.test(inputText);
      const hasGuilt = /selfish|ungrateful|bad person|yooooh|ao|disappointed|ashamed/i.test(inputText);

      const fogDetection = (hasFear || hasObligation || hasGuilt) ? {
        fear: hasFear ? "Implicit threats or fear of consequences are being used to control your behavior." : null,
        obligation: hasObligation ? "Appeals to duty, sacrifice, or 'owing' someone are creating false obligations." : null,
        guilt: hasGuilt ? "Language designed to make you feel like a 'bad person' for having boundaries." : null,
      } : undefined;

      setResult({
        realityCheck: response?.realityCheck || "Your feelings are valid and deserve attention. Let's explore what's really happening here.",
        detectedIssues,
        fogDetection,
        therapeuticInsight: response?.insight || "Take time to reflect on your feelings. Understanding patterns is the first step to change.",
        followUpQuestions: response?.followUp || ["What emotions come up when you think about this?", "How long have you been feeling this way?", "What would help you feel better?"],
        bigAgeScript: response?.script || "I'm taking time to understand my feelings and respond thoughtfully rather than reactively.",
        actionableTask: response?.task || "Take 5 minutes today to write down what you're feeling without judgment.",
        originalInput: inputText,
      });
    }
    
    setIsAnalyzing(false);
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

  const handleQuestionClick = (question: string) => {
    // Navigate to AI Therapy with context
    const context = {
      fromAnalyzer: true,
      originalInput: result?.originalInput || inputText,
      question: question,
      detectedIssues: result?.detectedIssues || [],
    };
    
    // Store context in sessionStorage for AI Therapy to pick up
    sessionStorage.setItem('analyzerContext', JSON.stringify(context));
    navigate('/chat');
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
              Issue Analyzer
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              Analyze Your Situation
            </h1>
            <p className="text-muted-foreground">
              Paste a conversation, message, or describe a situation. Our AI will identify 
              patterns, provide an objective reality check, and give you actionable guidance.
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

                  {/* Follow-up Questions - Now Clickable */}
                  <ResultCard
                    icon={<HelpCircle className="w-5 h-5" />}
                    title="Questions to Explore"
                    iconBg="bg-muted"
                    iconColor="text-muted-foreground"
                  >
                    <div className="space-y-2">
                      {result.followUpQuestions.map((question, index) => (
                        <button
                          key={index}
                          onClick={() => handleQuestionClick(question)}
                          className="flex items-center gap-3 w-full p-3 text-left rounded-xl bg-muted/50 hover:bg-primary-soft hover:text-primary transition-all group"
                        >
                          <span className="text-primary group-hover:text-primary">•</span>
                          <span className="flex-1">{question}</span>
                          <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-primary" />
                        </button>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground mt-3">
                      Click any question to explore it further in AI Therapy
                    </p>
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
