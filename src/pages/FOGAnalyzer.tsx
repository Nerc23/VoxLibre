import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, AlertTriangle, Heart, Scale, Send, Loader2, Sparkles, Copy, Check, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

interface AnalysisResult {
  realityCheck: string;
  fogDetection: {
    fear: string | null;
    obligation: string | null;
    guilt: string | null;
  };
  bigAgeScript: string;
  actionableTask: string;
}

// Sample scenarios for demo
const sampleScenarios = [
  {
    title: "Family Pressure",
    text: "Mom: You need to come home this weekend. Your sister needs help with the baby.\nMe: I have work commitments.\nMom: Yooooh. After everything we've done for you. You're so selfish. We'll remember this.",
  },
  {
    title: "Work Manipulation",
    text: "Boss: I need you to work this weekend. The project can't wait.\nMe: I have prior commitments.\nBoss: Everyone else is making sacrifices. I thought you were a team player. Maybe this role isn't right for you.",
  },
  {
    title: "Friend Guilt-Trip",
    text: "Friend: You never have time for me anymore.\nMe: I've been really busy with my new job.\nFriend: I was always there for you when you needed me. I guess I know where I stand now.",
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
    
    // Demo result - in production, this comes from the AI
    setResult({
      realityCheck: "You are being asked to sacrifice your work commitments for a task that is not your responsibility. Your personal boundaries are being dismissed, and your 'no' is being met with emotional manipulation tactics.",
      fogDetection: {
        fear: "The implicit threat of being remembered negatively ('We'll remember this') creates fear of future consequences and rejection.",
        obligation: "The phrase 'after everything we've done for you' implies a debt that must be repaid through obedience, regardless of your own needs.",
        guilt: "Being called 'selfish' for having boundaries is designed to make you feel like a bad person for prioritizing your legitimate commitments.",
      },
      bigAgeScript: "I understand you need help, and I care about the family. However, I have work commitments this weekend that I cannot change. I'm happy to help plan an alternative solution that works for everyone.",
      actionableTask: "Write down three things you've done for your family in the past month. Your worth isn't measured by your availability.",
    });
    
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

                  {/* FOG Detection */}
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
