import { useState, useRef, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, Send, Loader2, User, Bot, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const suggestedPrompts = [
  "I can't seem to say no to my family",
  "My boss makes me feel guilty for taking time off",
  "I feel anxious about setting boundaries",
  "How do I know if I'm being manipulated?",
  "I struggle with people-pleasing",
  "Help me prepare for a difficult conversation",
];

export default function AIChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "Hello, I'm your VoxLibre Resilience Coach. I'm here to help you identify emotional patterns, set healthy boundaries, and provide objective reality checks.\n\nYou can share a situation you're dealing with, ask for help preparing for a difficult conversation, or explore any feelings you'd like to process. Everything here stays private.\n\n**How can I support you today?**",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (text?: string) => {
    const messageText = text || input.trim();
    if (!messageText || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: messageText,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    // Simulate AI response (will be replaced with actual API call)
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Demo response based on input
    const response = generateDemoResponse(messageText);
    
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
          {messages.length <= 2 && (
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

function generateDemoResponse(input: string): string {
  const lowerInput = input.toLowerCase();

  if (lowerInput.includes("say no") || lowerInput.includes("family")) {
    return `I hear that you're struggling with saying no to your family. This is incredibly common, especially for those who grew up in environments where their needs came second.

**Let's break this down:**

🔍 **The Reality Check:** Setting boundaries isn't selfish—it's necessary for your wellbeing. When you say "no" to something that harms you, you're saying "yes" to yourself.

⚠️ **FOG Pattern Detected:** The difficulty in saying no often stems from:
- **Fear** of rejection or conflict
- **Obligation** based on "family duty" narratives
- **Guilt** for prioritizing your own needs

📝 **Your Big Age Script:**
> "I love you, and I need to take care of myself right now. I'm not available for this, but I hope you understand."

🎯 **Actionable Task:** Practice saying "no" to one small thing today—even just declining a phone call. Build that muscle.

**What specific situation with your family is weighing on you most right now?**`;
  }

  if (lowerInput.includes("boss") || lowerInput.includes("work") || lowerInput.includes("time off")) {
    return `Work-related guilt is so common, and it's often used as a manipulation tactic by employers, even unintentionally.

**The Reality Check:** Taking time off is part of your employment agreement. It's not a favor—it's your right. A healthy workplace respects boundaries.

⚠️ **FOG Detection:**
- **Guilt:** Being made to feel "uncommitted" for using your entitled time off
- **Fear:** Worry about job security for having needs
- **Obligation:** Pressure to always be "available"

📝 **Your Big Age Script:**
> "I have time off scheduled and have ensured coverage for my responsibilities. I'll be fully present when I return."

🎯 **Actionable Task:** Document this interaction. If it's a pattern, it's useful to have records.

**How does your boss typically react when you set work boundaries?**`;
  }

  if (lowerInput.includes("anxious") || lowerInput.includes("anxiety") || lowerInput.includes("boundaries")) {
    return `Feeling anxious about boundaries is completely normal—especially if you weren't taught that your needs matter.

**Let's ground you first:**
Take a deep breath. In for 4 counts, hold for 4, out for 6. You're safe right now.

**The Reality Check:** Anxiety before setting a boundary often means that boundary is necessary. The discomfort isn't a sign to stop—it's a sign you're growing.

💡 **Reframe:** "I'm not being difficult. I'm being honest about what I can and cannot do."

📝 **Your Big Age Script (for any situation):**
> "I understand this might not be the answer you wanted, but this is what works for me."

🎯 **Actionable Task:** Write down one boundary you wish you could set. Just writing it is a first step.

**What boundary feels most urgent to address right now?**`;
  }

  if (lowerInput.includes("manipulated") || lowerInput.includes("manipulation")) {
    return `Recognizing manipulation is the first step to freedom. Here are the signs I help people identify:

**The FOG Framework:**

🔴 **Fear-based manipulation:**
- Threats (subtle or direct)
- "If you don't... I will..."
- Creating urgency or panic

🟡 **Obligation-based manipulation:**
- "After everything I've done for you..."
- "Family always comes first"
- Making you responsible for their emotions

🟣 **Guilt-based manipulation:**
- "I guess I'm just not important to you"
- Silent treatment or passive aggression
- Making you feel "too sensitive"

**Other Red Flags:**
- Moving goalposts (nothing is ever enough)
- DARVO: Deny, Attack, Reverse Victim and Offender
- Love-bombing followed by coldness

📝 **Your Reality Check Tool:** When someone makes a request, ask yourself: "If I had no fear of their reaction, would I want to do this?"

**Can you share a specific interaction you'd like me to analyze?**`;
  }

  if (lowerInput.includes("people-pleasing") || lowerInput.includes("people pleasing")) {
    return `People-pleasing is often a survival strategy that served you well once—but may be hurting you now.

**The Reality Check:** People-pleasing isn't kindness. It's often:
- Fear of rejection wearing a "nice" mask
- A way to control how others see you
- Self-abandonment in exchange for approval

**Common Patterns:**
- Saying yes when you mean no
- Apologizing for things that aren't your fault
- Feeling responsible for others' emotions
- Difficulty knowing what YOU actually want

📝 **Your Big Age Script:**
> "Let me think about that and get back to you."
(This buys you time to check in with yourself)

🎯 **Actionable Task:** Today, when asked for something, pause for 5 seconds before responding. Notice your genuine first reaction before the "should" kicks in.

**When did you first learn that pleasing others was safer than being yourself?**`;
  }

  if (lowerInput.includes("conversation") || lowerInput.includes("prepare") || lowerInput.includes("difficult")) {
    return `I'd love to help you prepare for that difficult conversation. Let's role-play it so you feel confident.

**First, let's set the stage:**

1. **Who** is this conversation with?
2. **What** do you need to communicate?
3. **What** response are you most afraid of?

**General Framework for Difficult Conversations:**

📝 **The Script Structure:**
1. Start with your intention: "I want to talk because our relationship matters to me."
2. State facts, not accusations: "When [X] happens, I feel [Y]."
3. Make your request: "I need [specific boundary/change]."
4. Hold space: Let them respond without rushing to fix their feelings.

💪 **Remember:**
- You can't control their reaction—only your clarity
- "No" is a complete sentence
- You're not responsible for managing their emotions

**Tell me more about this conversation. I'll help you script it.**`;
  }

  // Default response
  return `Thank you for sharing that with me. I want to make sure I understand and give you the most helpful response.

**Let me reflect back what I'm hearing:** You're dealing with something that's weighing on you, and you're looking for clarity or support.

**A few directions we could go:**

1. 🔍 **FOG Analysis** - Share a specific message or situation, and I'll identify manipulation patterns
2. 💬 **Reality Check** - Tell me what happened, and I'll give you an objective breakdown
3. 📝 **Script Practice** - I'll help you craft boundary-setting responses
4. 🧘 **Grounding** - If you're feeling overwhelmed, I can guide you through a calming exercise

**What feels most useful right now?**

And remember: whatever you're feeling is valid. You're taking care of yourself by being here.`;
}
