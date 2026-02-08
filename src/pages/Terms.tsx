import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { motion } from "framer-motion";
import { FileText } from "lucide-react";

export default function Terms() {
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
                <FileText className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="font-display text-3xl font-bold">Terms of Service</h1>
                <p className="text-muted-foreground">Last updated: February 8, 2025</p>
              </div>
            </div>

            <div className="prose prose-sm dark:prose-invert max-w-none space-y-8">
              <section>
                <h2 className="text-xl font-semibold">1. Acceptance of Terms</h2>
                <p>
                  By accessing or using VoxLibre ("the Service"), you agree to be bound by these Terms of Service. 
                  If you disagree with any part of these terms, you may not access the Service.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold">2. Description of Service</h2>
                <p>
                  VoxLibre is a mental wellness support platform that provides:
                </p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Issue Analysis tools for identifying emotional patterns</li>
                  <li>Voice recording and transcription services (Vocal Vent)</li>
                  <li>AI-assisted therapeutic conversations</li>
                  <li>Private journaling with optional AI insights</li>
                  <li>Progress tracking and wellness dashboards</li>
                </ul>
                <p className="font-semibold text-warning">
                  IMPORTANT: VoxLibre is NOT a substitute for professional medical advice, diagnosis, or treatment. 
                  Always seek the advice of qualified health providers with any questions regarding mental health conditions.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold">3. User Accounts</h2>
                <p>To access certain features, you must register for an account. You agree to:</p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Provide accurate, current, and complete information</li>
                  <li>Maintain the security of your password and account</li>
                  <li>Accept responsibility for all activities under your account</li>
                  <li>Notify us immediately of any unauthorized use</li>
                </ul>
              </section>

              <section>
                <h2 className="text-xl font-semibold">4. Privacy and Data Protection</h2>
                <p>
                  Your privacy is paramount. Our data handling practices comply with applicable privacy laws 
                  and are designed with healthcare-grade security considerations:
                </p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>All personal health information is encrypted at rest and in transit</li>
                  <li>We implement access controls and audit logging</li>
                  <li>Your data is never sold to third parties</li>
                  <li>AI analysis is only performed with your explicit consent</li>
                  <li>You maintain full control over your data and can request deletion at any time</li>
                </ul>
              </section>

              <section>
                <h2 className="text-xl font-semibold">5. User Content</h2>
                <p>
                  You retain ownership of all content you submit (journal entries, voice recordings, messages). 
                  By using the Service, you grant VoxLibre a limited license to process this content solely 
                  for providing the Service to you.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold">6. Prohibited Uses</h2>
                <p>You agree NOT to:</p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Use the Service for any unlawful purpose</li>
                  <li>Attempt to access other users' accounts or data</li>
                  <li>Transmit harmful code or interfere with the Service</li>
                  <li>Impersonate any person or entity</li>
                  <li>Use the Service to harm yourself or others</li>
                </ul>
              </section>

              <section>
                <h2 className="text-xl font-semibold">7. Crisis Resources</h2>
                <p>
                  VoxLibre is not equipped to handle mental health emergencies. If you are in crisis or 
                  experiencing thoughts of self-harm, please contact emergency services or a crisis helpline immediately.
                </p>
                <div className="p-4 bg-warning/10 rounded-lg border border-warning/20">
                  <p className="font-semibold">South Africa Crisis Resources:</p>
                  <ul className="list-disc pl-6 mt-2">
                    <li>SADAG (South African Depression and Anxiety Group): 0800 567 567</li>
                    <li>Lifeline South Africa: 0861 322 322</li>
                    <li>Emergency Services: 10111</li>
                  </ul>
                </div>
              </section>

              <section>
                <h2 className="text-xl font-semibold">8. Limitation of Liability</h2>
                <p>
                  VoxLibre and its operators shall not be liable for any indirect, incidental, special, 
                  consequential, or punitive damages resulting from your use of or inability to use the Service.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold">9. Changes to Terms</h2>
                <p>
                  We reserve the right to modify these terms at any time. We will notify users of significant 
                  changes via email or through the Service. Continued use after changes constitutes acceptance.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold">10. Contact Information</h2>
                <p>
                  For questions about these Terms of Service, please contact us at support@voxlibre.com.
                </p>
              </section>
            </div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
