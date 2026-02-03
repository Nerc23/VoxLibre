import { motion } from "framer-motion";
import { Shield, Mic, MessageCircle, TrendingUp, Brain, Zap } from "lucide-react";

const features = [
  {
    icon: Shield,
    title: "FOG Detector",
    description: "Upload text or screenshots. Our AI identifies Fear, Obligation, and Guilt patterns in any communication.",
    color: "text-fog-fear",
    bgColor: "bg-fog-fear/10",
  },
  {
    icon: Mic,
    title: "Vocal Vent",
    description: "Record up to 5 minutes of audio. AI analyzes your sentiment, stress triggers, and emotional patterns.",
    color: "text-secondary-deep",
    bgColor: "bg-secondary",
  },
  {
    icon: MessageCircle,
    title: "AI Therapy Chat",
    description: "24/7 supportive conversation. Get reality checks, boundary scripts, and actionable advice.",
    color: "text-primary",
    bgColor: "bg-primary-soft",
  },
  {
    icon: Brain,
    title: "Reality Check Engine",
    description: "Strip away emotional manipulation. See situations objectively without the fog.",
    color: "text-fog-guilt",
    bgColor: "bg-fog-guilt/10",
  },
  {
    icon: Zap,
    title: "Big Age Scripts",
    description: "Get ready-to-use boundary responses. Professional, firm, and assertive one-liners.",
    color: "text-warning",
    bgColor: "bg-warning/10",
  },
  {
    icon: TrendingUp,
    title: "Progress Tracking",
    description: "Visualize your emotional growth. Track patterns, wins, and boundary-setting milestones.",
    color: "text-success",
    bgColor: "bg-success/10",
  },
];

export function FeaturesSection() {
  return (
    <section className="py-24 bg-gradient-to-b from-background to-muted/30">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            Your Complete Resilience Toolkit
          </h2>
          <p className="text-lg text-muted-foreground">
            Everything you need to identify manipulation, set boundaries, and reclaim your mental peace.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group p-6 rounded-2xl bg-card border border-border/50 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-1"
            >
              <div className={`w-12 h-12 rounded-xl ${feature.bgColor} flex items-center justify-center mb-4`}>
                <feature.icon className={`w-6 h-6 ${feature.color}`} />
              </div>
              <h3 className="font-display text-xl font-semibold text-foreground mb-2">
                {feature.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
