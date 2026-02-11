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

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface AnalyzerContext {
  fromAnalyzer: boolean;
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

export default function AIChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [analyzerContext, setAnalyzerContext] = useState<AnalyzerContext | null>(null);
  const [contextAutoSent, setContextAutoSent] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const contextStr = sessionStorage.getItem('analyzerContext');
    if (contextStr) {
      try {
        const context: AnalyzerContext = JSON.parse(contextStr);
        setAnalyzerContext(context);
        sessionStorage.removeItem('analyzerContext');

        // Show the standard welcome first, then auto-send the question as a user message
        const welcome: Message = {
          id: "welcome",
          role: "assistant",
          content: WELCOME_MESSAGE,
          timestamp: new Date(),
        };
        setMessages([welcome]);

        // Auto-send the analyzer question after a brief delay
        setTimeout(() => {
          const questionText = `From my earlier analysis, I'd like to explore this question: "${context.question}"

For context, here's what I was dealing with: ${context.originalInput.substring(0, 300)}${context.originalInput.length > 300 ? '...' : ''}`;
          
          autoSendMessage(questionText, [welcome]);
        }, 800);
        setContextAutoSent(true);
      } catch (e) {
        setMessages([getDefaultWelcome()]);
      }
    } else {
      setMessages([getDefaultWelcome()]);
    }
  }, []);

  const getDefaultWelcome = (): Message => ({
    id: "welcome",
    role: "assistant",
    content: WELCOME_MESSAGE,
    timestamp: new Date(),
  });

  const autoSendMessage = async (text: string, currentMessages: Message[]) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const conversationHistory = [{ role: "user" as const, content: text }];

      const { data, error } = await supabase.functions.invoke("ai-therapy-chat", {
        body: { messages: conversationHistory }
      });

      if (error) throw error;

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data?.message || "I'm here to listen. Could you tell me more about what you're experiencing?",
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Error:", error);
      const fallback: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "I hear you, and I want to make sure I give this the attention it deserves. Could you tell me a bit more about what's been happening? What feels most pressing right now?",
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, fallback]);
    }
    setIsLoading(false);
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

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: messageText,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const conversationHistory = messages
        .filter(m => m.id !== "welcome" && m.id !== "welcome-context")
        .map(m => ({
          role: m.role,
          content: m.content
        }));
      
      conversationHistory.push({ role: "user", content: messageText });

      const { data, error } = await supabase.functions.invoke("ai-therapy-chat", {
        body: { messages: conversationHistory }
      });

      if (error) throw error;

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data?.message || "I'm here to listen. Could you tell me more about what you're experiencing?",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Error sending message:", error);
      // Don't show generic error - provide a meaningful therapeutic fallback
      const fallbackMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "I want to make sure I give your message the thoughtful response it deserves. Could you share a bit more about what's on your mind? Sometimes putting things into words—even imperfectly—can help us understand what we're really feeling.\n\nI'm here, and I'm listening. Take your time.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, fallbackMessage]);
    }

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
        </div>
      </main>
    </div>
  );
}
