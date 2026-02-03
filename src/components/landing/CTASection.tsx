import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Shield } from "lucide-react";

export function CTASection() {
  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 gradient-calm opacity-50" />
      
      <div className="container relative z-10 mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto text-center"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary-soft mb-6">
            <Shield className="w-8 h-8 text-primary" />
          </div>

          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            Ready to Break Free?
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
            You deserve clarity, peace, and boundaries that protect your wellbeing. 
            Start your journey today—completely free.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" asChild className="min-w-[200px] shadow-glow">
              <Link to="/signup">
                Get Started Free
                <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="min-w-[200px]">
              <Link to="/analyzer">Try Demo</Link>
            </Button>
          </div>

          <p className="mt-8 text-sm text-muted-foreground">
            No credit card required. Your data is encrypted and private.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
