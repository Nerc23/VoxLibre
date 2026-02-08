import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { motion } from "framer-motion";
import { Shield, Lock, Eye, Database, Trash2, Bell } from "lucide-react";

export default function Privacy() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-xl bg-primary-soft flex items-center justify-center">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="font-display text-3xl font-bold">Privacy Policy</h1>
                <p className="text-muted-foreground">Last updated: February 8, 2025</p>
              </div>
            </div>

            {/* HIPAA Notice */}
            <div className="p-6 rounded-2xl bg-primary-soft border border-primary/20 mb-8">
              <h2 className="font-semibold text-lg mb-2 flex items-center gap-2">
                <Lock className="w-5 h-5 text-primary" />
                Healthcare-Grade Privacy Standards
              </h2>
              <p className="text-sm text-muted-foreground">
                While VoxLibre is not a covered entity under HIPAA, we voluntarily adopt HIPAA-aligned 
                security practices to protect your sensitive health information. We treat all personal 
                health information with the highest level of care and security.
              </p>
            </div>

            <div className="prose prose-sm dark:prose-invert max-w-none space-y-8">
              <section>
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Database className="w-5 h-5" />
                  Information We Collect
                </h2>
                
                <h3 className="text-lg font-medium mt-4">Personal Information</h3>
                <ul className="list-disc pl-6 space-y-1">
                  <li><strong>Account Data:</strong> Email address, display name, password (encrypted)</li>
                  <li><strong>Usage Data:</strong> Features used, session duration, interaction patterns</li>
                </ul>

                <h3 className="text-lg font-medium mt-4">Health-Related Information</h3>
                <ul className="list-disc pl-6 space-y-1">
                  <li><strong>Journal Entries:</strong> Text content you choose to save</li>
                  <li><strong>Voice Recordings:</strong> Audio files from Vocal Vent sessions</li>
                  <li><strong>Chat Messages:</strong> Conversations with the AI therapy feature</li>
                  <li><strong>Analysis Results:</strong> Issue detection and therapeutic insights</li>
                </ul>

                <div className="p-4 bg-muted rounded-lg mt-4">
                  <p className="text-sm">
                    <strong>AI Analysis Consent:</strong> We only analyze your content when you explicitly 
                    enable the "Allow VoxLibre Analysis" toggle. Without your consent, your content remains 
                    completely private and unprocessed.
                  </p>
                </div>
              </section>

              <section>
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Lock className="w-5 h-5" />
                  How We Protect Your Data
                </h2>
                
                <h3 className="text-lg font-medium mt-4">Technical Safeguards</h3>
                <ul className="list-disc pl-6 space-y-1">
                  <li><strong>Encryption:</strong> All data is encrypted using AES-256 at rest and TLS 1.3 in transit</li>
                  <li><strong>Access Controls:</strong> Role-based access with multi-factor authentication for staff</li>
                  <li><strong>Audit Logging:</strong> All data access is logged and monitored</li>
                  <li><strong>Secure Infrastructure:</strong> Hosted on SOC 2 Type II certified infrastructure</li>
                </ul>

                <h3 className="text-lg font-medium mt-4">Administrative Safeguards</h3>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Regular security training for all personnel</li>
                  <li>Background checks for employees with data access</li>
                  <li>Incident response procedures and breach notification protocols</li>
                  <li>Regular security audits and penetration testing</li>
                </ul>
              </section>

              <section>
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Eye className="w-5 h-5" />
                  How We Use Your Information
                </h2>
                <ul className="list-disc pl-6 space-y-1">
                  <li><strong>Service Delivery:</strong> To provide AI analysis, transcription, and therapeutic features</li>
                  <li><strong>Personalization:</strong> To customize your experience and track your progress</li>
                  <li><strong>Improvement:</strong> To improve our AI models (only with anonymized, aggregated data)</li>
                  <li><strong>Communication:</strong> To send service updates and respond to inquiries</li>
                </ul>
                
                <div className="p-4 bg-success/10 rounded-lg mt-4 border border-success/20">
                  <p className="text-sm font-semibold text-success">We NEVER:</p>
                  <ul className="list-disc pl-6 mt-2 text-sm">
                    <li>Sell your personal or health information to third parties</li>
                    <li>Share identifiable data with advertisers</li>
                    <li>Use your content for purposes you haven't consented to</li>
                    <li>Access your private entries without explicit permission</li>
                  </ul>
                </div>
              </section>

              <section>
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Bell className="w-5 h-5" />
                  Third-Party Services
                </h2>
                <p>We use select third-party services to provide functionality:</p>
                <ul className="list-disc pl-6 space-y-1">
                  <li><strong>AI Processing:</strong> HuggingFace and Google AI for therapeutic analysis</li>
                  <li><strong>Speech Recognition:</strong> Browser-based Web Speech API (processed locally)</li>
                  <li><strong>Authentication:</strong> Secure identity management</li>
                </ul>
                <p className="mt-2">
                  All third-party processors are vetted for security compliance and bound by data processing agreements.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Trash2 className="w-5 h-5" />
                  Your Rights
                </h2>
                <p>You have the right to:</p>
                <ul className="list-disc pl-6 space-y-1">
                  <li><strong>Access:</strong> Request a copy of all data we hold about you</li>
                  <li><strong>Correction:</strong> Update or correct inaccurate information</li>
                  <li><strong>Deletion:</strong> Request permanent deletion of your account and data</li>
                  <li><strong>Portability:</strong> Export your data in a machine-readable format</li>
                  <li><strong>Restriction:</strong> Limit how we process your information</li>
                  <li><strong>Withdrawal:</strong> Revoke consent for AI analysis at any time</li>
                </ul>
                <p className="mt-2">
                  To exercise these rights, contact us at privacy@voxlibre.com.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold">Data Retention</h2>
                <ul className="list-disc pl-6 space-y-1">
                  <li><strong>Active Accounts:</strong> Data retained while your account is active</li>
                  <li><strong>Deleted Accounts:</strong> Data permanently deleted within 30 days</li>
                  <li><strong>Voice Recordings:</strong> Automatically deleted after transcription unless you choose to save</li>
                  <li><strong>Backups:</strong> Encrypted backups retained for 90 days for disaster recovery</li>
                </ul>
              </section>

              <section>
                <h2 className="text-xl font-semibold">Children's Privacy</h2>
                <p>
                  VoxLibre is not intended for children under 18. We do not knowingly collect information 
                  from minors. If you believe a minor has provided us with personal information, please 
                  contact us immediately.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold">International Data Transfers</h2>
                <p>
                  Your data may be processed in countries outside your residence. We ensure adequate 
                  protections through standard contractual clauses and compliance with applicable 
                  data protection regulations.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold">Changes to This Policy</h2>
                <p>
                  We may update this Privacy Policy periodically. We will notify you of material changes 
                  via email or prominent notice on the Service before changes take effect.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold">Contact Us</h2>
                <p>For privacy-related questions or concerns:</p>
                <ul className="list-none space-y-1 mt-2">
                  <li><strong>Email:</strong> privacy@voxlibre.com</li>
                  <li><strong>Data Protection Officer:</strong> dpo@voxlibre.com</li>
                </ul>
              </section>
            </div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
