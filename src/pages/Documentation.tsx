import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { motion } from "framer-motion";
import { BookOpen, Shield, Mic, MessageCircle, PenLine, BarChart3, Lock, Brain, Heart } from "lucide-react";

const sections = [
  {
    icon: Shield,
    title: "Issue Analyzer",
    content: "Paste a conversation, message, or describe any situation. The AI uses CBT, DBT, and ACT frameworks to identify manipulation tactics (FOG: Fear, Obligation, Guilt), anxiety patterns, relationship dynamics, and 20+ mental health categories. You'll receive a structured analysis: Reality Check, Issues Identified, Deeper Insight, Questions to Explore, Big Age Script, and Actionable Task."
  },
  {
    icon: Mic,
    title: "Vocal Vent",
    content: "Record up to 5 minutes of audio using your device's microphone. The Web Speech API transcribes your speech in real-time. When you stop and click 'Analyze', the AI performs sentiment analysis, emotion detection, and stress pattern identification. The same structured analysis framework is applied to give you clinical-grade feedback on what you expressed."
  },
  {
    icon: MessageCircle,
    title: "AI Therapy Chat",
    content: "An interactive, conversational therapy experience powered by the VoxLibre Resilience Coach. It uses evidence-based frameworks (CBT, DBT, ACT, psychodynamic therapy, trauma-informed care) to provide deep, contextual support. The chat maintains conversation history for continuity and asks thoughtful follow-up questions to help you explore issues at depth."
  },
  {
    icon: PenLine,
    title: "Journal",
    content: "A private journaling space where entries are stored locally by default. You control whether VoxLibre can analyze each entry. When AI analysis is enabled, the system identifies emotional patterns, provides insights, and suggests actionable steps. Entries can optionally be shared via WhatsApp, email, or clipboard."
  },
  {
    icon: BarChart3,
    title: "Dashboard",
    content: "Track your progress in real-time across all features. The dashboard shows daily streaks, activity history, progress metrics (Analyses, Activities, Self-Care, Support Sessions) across Week, Month, and All Time views. The Freedom Roadmap lets you manage empowering tasks—add, edit, toggle, and delete them as you progress."
  },
  {
    icon: Lock,
    title: "Privacy & Security",
    content: "VoxLibre follows HIPAA-aligned standards. Journal entries are private by default. All data is encrypted in transit and at rest. You can perform a 'Fresh Start' from your profile to permanently delete all collected data. We never share personal data with third parties. Crisis support (SADAG: 0800 567 567) is integrated throughout."
  },
  {
    icon: Brain,
    title: "Universal Clinical Framework",
    content: "All analysis features use a Universal Clinical Framework grounded in Cognitive Behavioral Therapy (CBT), Dialectical Behavior Therapy (DBT), and Acceptance and Commitment Therapy (ACT). This enables accurate identification of 20+ mental health categories including anxiety disorders, depression, trauma/PTSD, relationship issues, burnout, grief, perfectionism, and codependency."
  },
  {
    icon: Heart,
    title: "Crisis Support",
    content: "VoxLibre is not a replacement for professional therapy. If you or someone you know is in crisis, please contact SADAG (South African Depression and Anxiety Group) at 0800 567 567 — available 24/7, toll-free. Crisis resources are displayed throughout the application to ensure immediate help is always accessible."
  },
];

export default function Documentation() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-soft text-primary text-sm font-medium mb-4">
              <BookOpen className="w-4 h-4" />
              Documentation
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              How VoxLibre Works
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A comprehensive guide to every feature, the clinical frameworks behind them, and how to get the most out of your resilience journey.
            </p>
          </motion.div>

          <div className="space-y-6">
            {sections.map((section, i) => (
              <motion.div
                key={section.title}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="p-6 rounded-2xl bg-card border border-border/50"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-primary-soft flex items-center justify-center flex-shrink-0">
                    <section.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-semibold text-foreground mb-2">{section.title}</h2>
                    <p className="text-muted-foreground leading-relaxed">{section.content}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
