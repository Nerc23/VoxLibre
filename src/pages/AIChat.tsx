import { useState, useRef, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, Send, Loader2, User, Bot, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import { detectIssues, therapeuticResponses, type DetectedIssue, type IssueCategory } from "@/lib/issueAnalysis";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  detectedIssues?: DetectedIssue[];
}

interface AnalyzerContext {
  fromAnalyzer: boolean;
  originalInput: string;
  question: string;
  detectedIssues: DetectedIssue[];
}

const suggestedPrompts = [
  "I can't seem to say no to my family",
  "I feel anxious about setting boundaries",
  "I've been feeling really low lately",
  "I'm constantly comparing myself to others",
  "I think I might be burned out",
  "Help me prepare for a difficult conversation",
];

export default function AIChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [analyzerContext, setAnalyzerContext] = useState<AnalyzerContext | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Check for context from Issue Analyzer on mount
  useEffect(() => {
    const contextStr = sessionStorage.getItem('analyzerContext');
    if (contextStr) {
      try {
        const context: AnalyzerContext = JSON.parse(contextStr);
        setAnalyzerContext(context);
        sessionStorage.removeItem('analyzerContext');

        // Create welcome message with context
        const contextualWelcome: Message = {
          id: "welcome-context",
          role: "assistant",
          content: generateContextualWelcome(context),
          timestamp: new Date(),
        };
        setMessages([contextualWelcome]);
      } catch (e) {
        // If parsing fails, use default welcome
        setMessages([getDefaultWelcome()]);
      }
    } else {
      setMessages([getDefaultWelcome()]);
    }
  }, []);

  const getDefaultWelcome = (): Message => ({
    id: "welcome",
    role: "assistant",
    content: "Hello, I'm your VoxLibre Resilience Coach. I'm here to help you identify emotional patterns, set healthy boundaries, and provide support for whatever you're going through.\n\nWhether it's anxiety, relationship struggles, grief, burnout, job search frustration, or feeling stuck—I'm here to listen without judgment.\n\n**What's on your mind today?**",
    timestamp: new Date(),
  });

  const generateContextualWelcome = (context: AnalyzerContext): string => {
    const primaryIssue = context.detectedIssues[0];
    const issueLabel = primaryIssue?.label || "your situation";

    return `I see you came from the Issue Analyzer with a question about **${issueLabel}**.

**Your question:** "${context.question}"

**Based on your situation:**
${context.originalInput.substring(0, 200)}${context.originalInput.length > 200 ? '...' : ''}

Let me provide some guidance on this...

---

${generateContextualResponse(context)}

---

**Would you like to explore this further?** Feel free to share more details or ask follow-up questions.`;
  };

  const generateContextualResponse = (context: AnalyzerContext): string => {
    const primaryIssue = context.detectedIssues[0];
    if (!primaryIssue) return "I'm here to help you explore this further. What aspect would you like to dig into?";

    const response = therapeuticResponses[primaryIssue.category];
    if (!response) return "Let's explore this together. Tell me more about what you're experiencing.";

    // Provide guidance based on the question
    const question = context.question.toLowerCase();
    
    if (question.includes("pattern") || question.includes("how long")) {
      return `**Understanding Your Patterns:**\n\n${response.insight}\n\n**Something to consider:** Patterns often develop as survival mechanisms. They served a purpose once, even if they no longer serve you now. The fact that you're recognizing them is the first step toward change.`;
    }
    
    if (question.includes("feel") || question.includes("body")) {
      return `**The Mind-Body Connection:**\n\nYour body often knows things before your conscious mind catches up. The sensations you're experiencing—tension, tightness, heaviness—are your nervous system communicating.\n\n**Grounding Exercise:**\n${response.task}`;
    }
    
    if (question.includes("afraid") || question.includes("worst")) {
      return `**Facing the Fear:**\n\nOften, naming our worst fears reduces their power over us. The anxiety comes from the unknown, the "what if." When we actually articulate the fear, we can start to problem-solve.\n\n${response.realityCheck}`;
    }

    if (question.includes("care") || question.includes("yourself")) {
      return `**Self-Care in Difficult Times:**\n\nWhen we're struggling, self-care often falls to the bottom of the priority list. But that's exactly when it matters most.\n\n**One thing you can do right now:**\n${response.task}`;
    }

    // Default contextual response
    return `**Let's Explore This:**\n\n${response.insight}\n\n**A Perspective Shift:**\n${response.realityCheck.split('.').slice(0, 2).join('.')}.`;
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (text?: string) => {
    const messageText = text || input.trim();
    if (!messageText || isLoading) return;

    // Detect issues in user message
    const detectedIssues = detectIssues(messageText);

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: messageText,
      timestamp: new Date(),
      detectedIssues,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    // Simulate AI response
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Generate contextual response based on detected issues
    const response = generateTherapeuticResponse(messageText, detectedIssues);
    
    const assistantMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      content: response,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, assistantMessage]);
    setIsLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-20 pb-4 flex flex-col">
        <div className="container mx-auto px-4 flex-1 flex flex-col max-w-3xl">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 py-4 border-b border-border/50"
          >
            <div className="w-10 h-10 rounded-xl bg-primary-soft flex items-center justify-center">
              <MessageCircle className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="font-display text-lg font-semibold text-foreground">AI Therapy Chat</h1>
              <p className="text-xs text-muted-foreground">Your 24/7 resilience coach</p>
            </div>
          </motion.div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto py-4 space-y-4">
            <AnimatePresence initial={false}>
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={cn(
                    "flex gap-3",
                    message.role === "user" ? "flex-row-reverse" : ""
                  )}
                >
                  <div
                    className={cn(
                      "w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center",
                      message.role === "user" ? "bg-primary" : "bg-secondary"
                    )}
                  >
                    {message.role === "user" ? (
                      <User className="w-4 h-4 text-primary-foreground" />
                    ) : (
                      <Bot className="w-4 h-4 text-secondary-deep" />
                    )}
                  </div>
                  <div
                    className={cn(
                      "max-w-[80%] p-4 rounded-2xl",
                      message.role === "user"
                        ? "bg-primary text-primary-foreground rounded-tr-md"
                        : "bg-card border border-border/50 rounded-tl-md"
                    )}
                  >
                    {message.role === "user" ? (
                      <p className="whitespace-pre-wrap">{message.content}</p>
                    ) : (
                      <div className="prose prose-sm dark:prose-invert max-w-none">
                        <ReactMarkdown>{message.content}</ReactMarkdown>
                      </div>
                    )}
                    <p className={cn(
                      "text-[10px] mt-2",
                      message.role === "user" ? "text-primary-foreground/70" : "text-muted-foreground"
                    )}>
                      {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex gap-3"
              >
                <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center">
                  <Bot className="w-4 h-4 text-secondary-deep" />
                </div>
                <div className="p-4 rounded-2xl rounded-tl-md bg-card border border-border/50">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Prompts */}
          {messages.length <= 2 && !analyzerContext && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="py-3"
            >
              <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Try asking...
              </p>
              <div className="flex flex-wrap gap-2">
                {suggestedPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => handleSend(prompt)}
                    className="px-3 py-1.5 text-xs rounded-full bg-muted hover:bg-muted-foreground/10 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Input Area */}
          <div className="pt-3 border-t border-border/50">
            <div className="flex gap-2">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Share what's on your mind..."
                className="min-h-[52px] max-h-32 resize-none bg-card"
                rows={1}
              />
              <Button
                onClick={() => handleSend()}
                disabled={!input.trim() || isLoading}
                className="h-auto px-4"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
            </div>
            <p className="text-[10px] text-muted-foreground text-center mt-2">
              VoxLibre provides supportive guidance but is not a replacement for professional therapy.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

function generateTherapeuticResponse(input: string, issues: DetectedIssue[]): string {
  if (issues.length === 0) {
    return `Thank you for sharing that with me. I want to make sure I understand and give you the most helpful response.

**What I'm hearing:** You're dealing with something that's weighing on you, and you're looking for clarity or support.

**A few directions we could go:**

1. 🔍 **Issue Analysis** - Share a specific message or situation, and I'll identify patterns
2. 💬 **Reality Check** - Tell me what happened, and I'll give you an objective breakdown
3. 📝 **Script Practice** - I'll help you craft boundary-setting responses
4. 🧘 **Grounding** - If you're feeling overwhelmed, I can guide you through a calming exercise

**What feels most useful right now?**

And remember: whatever you're feeling is valid. You're taking care of yourself by being here.`;
  }

  const primaryIssue = issues[0];
  const response = therapeuticResponses[primaryIssue.category];
  
  if (!response) {
    return generateGenericSupport();
  }

  // Build a rich, therapeutic response
  let output = "";

  // Reality Check
  output += `**🔍 The Reality Check:**\n${response.realityCheck}\n\n`;

  // Show detected patterns
  if (issues.length > 0) {
    const severityIcon = primaryIssue.severity === "high" ? "🔴" : primaryIssue.severity === "moderate" ? "🟡" : "🟢";
    output += `**${severityIcon} What I'm Noticing:**\n`;
    issues.slice(0, 3).forEach(issue => {
      output += `- **${issue.label}**: ${issue.description}\n`;
    });
    output += "\n";
  }

  // Therapeutic Insight
  output += `**💡 A Deeper Look:**\n${response.insight}\n\n`;

  // Big Age Script
  output += `**📝 Your Script (if you need words):**\n> "${response.script}"\n\n`;

  // Actionable Task
  output += `**🎯 One Thing You Can Do Right Now:**\n${response.task}\n\n`;

  // Follow-up questions (pick 2)
  const questions = response.followUp.slice(0, 2);
  output += `**Questions to consider:**\n`;
  questions.forEach(q => {
    output += `- ${q}\n`;
  });

  output += `\n---\n*I'm here to explore this further whenever you're ready.*`;

  return output;
}

function generateGenericSupport(): string {
  return `Thank you for sharing that with me. I can hear that you're working through something important.

**What I notice:** You're reaching out for support, which takes courage. Whatever you're experiencing is valid.

**Let's explore together:**
- Can you tell me more about what's been happening?
- When did you first start feeling this way?
- What would feel like progress to you?

I'm here to listen without judgment and help you find clarity.`;
}
