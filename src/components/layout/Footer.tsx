import { Link } from "react-router-dom";
import { Logo } from "@/components/ui/Logo";
import { Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-muted/50 border-t border-border">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <Logo size="md" />
            <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
              Your digital backbone for emotional resilience. Identify manipulation, 
              set boundaries, and reclaim your peace.
            </p>
          </div>

          {/* Features */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Features</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/analyzer" className="hover:text-primary transition-colors">Issue Analyzer</Link></li>
              <li><Link to="/vocal-vent" className="hover:text-primary transition-colors">Vocal Vent</Link></li>
              <li><Link to="/chat" className="hover:text-primary transition-colors">AI Therapy Chat</Link></li>
              <li><Link to="/journal" className="hover:text-primary transition-colors">Journal</Link></li>
              <li><Link to="/dashboard" className="hover:text-primary transition-colors">Dashboard</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Resources</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/documentation" className="hover:text-primary transition-colors">Documentation</Link></li>
              <li><Link to="/case-studies" className="hover:text-primary transition-colors">Case Studies</Link></li>
              <li><Link to="/faq" className="hover:text-primary transition-colors">FAQ</Link></li>
              <li><Link to="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Support</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="mailto:support@voxlibre.app" className="hover:text-primary transition-colors">Contact Us</a></li>
              <li><Link to="/support" className="hover:text-primary transition-colors">Professional Support</Link></li>
              <li><Link to="/terms" className="hover:text-primary transition-colors">Terms of Service</Link></li>
            </ul>
            <div className="mt-6 p-3 rounded-lg bg-primary-soft/50">
              <p className="text-xs text-muted-foreground mb-1">
                If you're in crisis, please contact:
              </p>
              <p className="text-xs font-medium text-primary">
                SADAG: 0800 567 567 (24/7 Free)
              </p>
              <p className="text-xs text-muted-foreground">
                South African Depression and Anxiety Group
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} VoxLibre. All rights reserved.
          </p>
          <p className="text-sm text-muted-foreground flex items-center gap-1">
            Made with <Heart className="w-4 h-4 text-primary fill-primary" /> for your peace of mind
          </p>
        </div>
      </div>
    </footer>
  );
}
