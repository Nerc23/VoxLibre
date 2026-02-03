import { motion } from "framer-motion";
import { Quote } from "lucide-react";

const testimonials = [
  {
    quote: "VoxLibre helped me see my mother's messages for what they really were. The 'Big Age Script' gave me the exact words I needed.",
    author: "Sarah K.",
    role: "Recovered from parentification",
  },
  {
    quote: "For years I thought I was the problem. The FOG Analyzer showed me the manipulation patterns I couldn't see before.",
    author: "Michael R.",
    role: "Setting healthy boundaries",
  },
  {
    quote: "The Vocal Vent feature is like having a therapist on call. I can process my feelings anytime, anywhere.",
    author: "Priya M.",
    role: "Managing daily anxiety",
  },
];

export function TestimonialsSection() {
  return (
    <section className="py-24 bg-gradient-to-b from-muted/30 to-background">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            Stories of Transformation
          </h2>
          <p className="text-lg text-muted-foreground">
            Real people reclaiming their peace, one boundary at a time.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="relative p-6 rounded-2xl bg-card border border-border/50 shadow-soft"
            >
              <Quote className="w-8 h-8 text-primary/30 mb-4" />
              <p className="text-foreground leading-relaxed mb-6">
                "{testimonial.quote}"
              </p>
              <div className="border-t border-border pt-4">
                <p className="font-semibold text-foreground">{testimonial.author}</p>
                <p className="text-sm text-muted-foreground">{testimonial.role}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
