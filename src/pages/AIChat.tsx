import { useState, useRef, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, Send, Loader2, User, Bot, Sparkles, Phone } from "lucide-react";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface AnalyzerContext {
  fromAnalyzer: boolean;
  source?: string;
  summary?: string;
  originalInput: string;
  question: string;
  detectedIssues: any[];
}

const suggestedPrompts = [
  "I can't seem to say no to my family",
  "I feel anxious about setting boundaries",
  "I've been feeling really low lately",
  "I'm constantly comparing myself to others",
  "I think I might be burned out",
  "Help me prepare for a difficult conversation",
];

const WELCOME_MESSAGE = `Hello, I'm your VoxLibre Resilience Coach. I'm here to help you identify emotional patterns, set healthy boundaries, and provide support for whatever you're going through.

Whether it's anxiety, relationship struggles, grief, burnout, job search frustration, or feeling stuck—I'm here to listen without judgment.

**What's on your mind today?**`;

const END_PATTERNS = /\b(bye|goodbye|good night|that'?s all|that is all|i'?m done|im done|i am done|end (the |this )?(chat|conversation|session)|stop (the )?(chat|conversation)|no more questions|thank(s| you)[^?]{0,30}(that'?s|i'?m) (good|fine|all)|i'?m good now|talk later|gotta go|have to go)\b/i;

const getDefaultWelcome = (): Message => ({
  id: "welcome",
  role: "assistant",
  content: WELCOME_MESSAGE,
  timestamp: new Date(),
});

export default function AIChat() {
  const { user } = useAuth();
  const storageKey = `voxlibre_chat_${user?.id ?? "guest"}`;
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [analyzerContext, setAnalyzerContext] = useState<AnalyzerContext | null>(null);
  const [ended, setEnded] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesRef = useRef<Message[]>([]);
  messagesRef.current = messages;

  const callAI = async (history: { role: "user" | "assistant"; content: string }[], userWantsToEnd: boolean) => {
    const { data, error } = await supabase.functions.invoke("ai-therapy-chat", {
      body: { messages: history, endConversation: userWantsToEnd },
    });
    if (error) throw error;
    return data?.message as string | undefined;
  };

  // Restore saved conversation or start one from carried-over context
  useEffect(() => {
    setHydrated(false);
    const contextStr = sessionStorage.getItem('analyzerContext');
    if (contextStr) {
      sessionStorage.removeItem('analyzerContext');
      try {
        const context: AnalyzerContext = JSON.parse(contextStr);
        setAnalyzerContext(context);
        setEnded(false);
        const source = context.source || "Issue Analyzer";
        const carried: Message[] = [
          getDefaultWelcome(),
          {
            id: `ctx-user-${Date.now()}`,
            role: "user",
            content: `Carried over from ${source}:\n\n"${context.originalInput.substring(0, 600)}${context.originalInput.length > 600 ? '...' : ''}"`,
            timestamp: new Date(),
          },
          {
            id: `ctx-ai-${Date.now()}`,
            role: "assistant",
            content: `${context.summary ? `**What ${source} picked up:**\n\n${context.summary}\n\n` : ""}**${source} asked you:** _${context.question}_\n\nTake your time — answer in your own words and we'll work through it together.`,
            timestamp: new Date(),
          },
        ];
        setMessages(carried);
        setHydrated(true);
        return;
      } catch { /* fall through */ }
    }
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setMessages(parsed.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) })));
        setHydrated(true);
        return;
      } catch { /* ignore */ }
    }
    setMessages([getDefaultWelcome()]);
    setHydrated(true);
  }, [storageKey]);

  // Persist active conversation so it survives navigating to other pages
  useEffect(() => {
    if (!hydrated) return;
    if (ended || messages.length <= 1) {
      localStorage.removeItem(storageKey);
    } else {
      localStorage.setItem(storageKey, JSON.stringify(messages));
    }
  }, [messages, ended, hydrated, storageKey]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const startNewConversation = () => {
    localStorage.removeItem(storageKey);
    setAnalyzerContext(null);
    setEnded(false);
    setMessages([getDefaultWelcome()]);
  };

  const handleSend = async (text?: string, forceEnd = false) => {
    const messageText = text || input.trim();
    if (!messageText || isLoading) return;
    const wantsToEnd = forceEnd || END_PATTERNS.test(messageText);

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: messageText,
      timestamp: new Date(),
    };

    const conversationHistory = messagesRef.current
      .filter(m => m.id !== "welcome")
      .map(m => ({ role: m.role, content: m.content }));
    conversationHistory.push({ role: "user", content: messageText });

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const reply = await callAI(conversationHistory, wantsToEnd);
      setMessages((prev) => [...prev, {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: reply || (wantsToEnd ? "Thank you for today. Take care of yourself — I'm here whenever you want to talk again." : "I'm here to listen. Could you tell me more?"),
        timestamp: new Date(),
      }]);
    } catch (error) {
      console.error("Error sending message:", error);
      setMessages((prev) => [...prev, {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: wantsToEnd
          ? "Thank you for sharing today. Take care of yourself — I'm here whenever you need me."
          : "I want to give your message the attention it deserves. Could you share a bit more about what's on your mind?",
        timestamp: new Date(),
      }]);
    }

    if (wantsToEnd) setEnded(true);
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
            <div className="w-10 h-10 rounded-xl bg-sky-soft flex items-center justify-center">
              <MessageCircle className="w-5 h-5 text-sky" />
            </div>
            <div className="flex-1">
              <h1 className="font-display text-lg font-semibold text-foreground">AI Therapy Chat</h1>
              <p className="text-xs text-muted-foreground">Your 24/7 resilience coach</p>
            </div>
            {messages.length > 1 && !ended && (
              <Button variant="outline" size="sm" disabled={isLoading} onClick={() => handleSend("I'd like to end our conversation here.", true)}>
                End conversation
              </Button>
            )}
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

          {/* Suggested Prompts - only show when no analyzer context and few messages */}
          {messages.length <= 1 && !analyzerContext && (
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
          {ended ? (
            <div className="pt-3 border-t border-border/50 text-center space-y-2">
              <p className="text-sm text-muted-foreground">This conversation has ended.</p>
              <Button onClick={startNewConversation}>Start a new conversation</Button>
            </div>
          ) : (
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
            <div className="flex items-center justify-between mt-2">
              <p className="text-[10px] text-muted-foreground">
                VoxLibre provides supportive guidance but is not a replacement for professional therapy.
              </p>
              <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                <Phone className="w-3 h-3" />
                SADAG: 0800 567 567
              </div>
            </div>
          </div>
          )}
        </div>
      </main>
    </div>
  );
}
