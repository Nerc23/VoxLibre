import { motion } from "framer-motion";
import { Upload, Brain, FileText, Sparkles } from "lucide-react";

const steps = [
  {
    step: "01",
    icon: Upload,
    title: "Share Your Situation",
    description: "Upload a screenshot, paste a conversation, or record your thoughts via audio.",
  },
  {
    step: "02",
    icon: Brain,
    title: "AI Analysis",
    description: "Our AI identifies F.O.G. patterns, emotional manipulation tactics, and stress triggers.",
  },
  {
    step: "03",
    icon: FileText,
    title: "Reality Check",
    description: "Receive an objective breakdown of the situation, stripped of emotional weight.",
  },
  {
    step: "04",
    icon: Sparkles,
    title: "Take Action",
    description: "Get your personalized 'Big Age Script' and one actionable task to reclaim power.",
  },
];

export function HowItWorksSection() {
  return (
    <section className="py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            How VoxLibre Works
          </h2>
          <p className="text-lg text-muted-foreground">
            From confusion to clarity in four simple steps.
          </p>
        </motion.div>

        <div className="max-w-4xl mx-auto">
          <div className="relative">
            {/* Connecting Line */}
            <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary via-secondary-deep to-primary-glow hidden md:block" />

            <div className="space-y-8">
              {steps.map((step, index) => (
                <motion.div
                  key={step.step}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.15 }}
                  className="relative flex items-start gap-6 md:gap-8"
                >
                  {/* Step Number Circle */}
                  <div className="relative z-10 flex-shrink-0 w-16 h-16 rounded-full bg-gradient-to-br from-primary to-primary-glow flex items-center justify-center shadow-glow">
                    <step.icon className="w-7 h-7 text-primary-foreground" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 pt-2">
                    <span className="text-sm font-medium text-primary mb-1 block">
                      Step {step.step}
                    </span>
                    <h3 className="font-display text-xl font-semibold text-foreground mb-2">
                      {step.title}
                    </h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
