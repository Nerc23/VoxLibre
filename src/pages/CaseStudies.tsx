import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { motion } from "framer-motion";
import { FlaskConical, AlertTriangle, Brain, Heart, Shield, TrendingUp, Users, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface CaseStudy {
  id: number;
  title: string;
  category: string;
  severity: "high" | "moderate" | "low";
  scenario: string;
  issuesIdentified: string[];
  clinicalApproach: string;
  outcome: string;
  keyInsight: string;
}

const caseStudies: CaseStudy[] = [
  {
    id: 1,
    title: "Health Anxiety Spiral",
    category: "Health Anxiety / Hypochondria",
    severity: "high",
    scenario: "A 28-year-old individual reports spending 4+ hours daily searching medical symptoms online after experiencing minor headaches. They describe heart racing, shaking, and catastrophic thinking about rare diagnoses. Sleep and work performance have declined significantly.",
    issuesIdentified: ["Health Anxiety", "Reassurance-Seeking Behavior", "Catastrophic Thinking", "Somatic Symptom Amplification"],
    clinicalApproach: "CBT-based exposure and response prevention was applied. The intervention focused on identifying the reassurance-seeking cycle (symptom → Google → temporary relief → increased anxiety) and introducing graded exposure to uncertainty. Psychoeducation about the anxiety-somatic symptom feedback loop was provided.",
    outcome: "Reduction in symptom-checking behavior from 4+ hours to under 30 minutes daily. Client developed tolerance for health uncertainty and identified the pattern as anxiety-driven rather than medically significant.",
    keyInsight: "Health anxiety often masquerades as responsible health monitoring. The key differentiator is the compulsive, escalating nature of symptom searching and the inability of reassurance to provide lasting relief."
  },
  {
    id: 2,
    title: "Family Manipulation via FOG",
    category: "Emotional Manipulation / Codependency",
    severity: "high",
    scenario: "A 35-year-old reports chronic guilt and stomach distress when receiving calls from their mother. The parent uses phrases like 'after everything we've done for you' and 'you're so selfish' when boundaries are set. The individual cancels personal plans to meet family demands despite severe emotional distress.",
    issuesIdentified: ["FOG (Fear, Obligation, Guilt) Tactics", "Codependency", "People-Pleasing", "Boundary Violations", "Somatic Stress Response"],
    clinicalApproach: "DBT interpersonal effectiveness skills (DEAR MAN, FAST) were introduced for boundary-setting. ACT defusion techniques helped the client separate guilt feelings from values-based decisions. The FOG pattern was explicitly named and deconstructed.",
    outcome: "Client successfully set and maintained a boundary around weekend availability. Physical symptoms (stomach distress) reduced significantly once the guilt response was understood as a conditioned pattern rather than a moral signal.",
    keyInsight: "Guilt is frequently weaponized in family systems. Teaching clients that guilt is a feeling—not evidence of wrongdoing—is foundational to breaking FOG cycles."
  },
  {
    id: 3,
    title: "Job Search Burnout",
    category: "Career Frustration / Self-Esteem",
    severity: "moderate",
    scenario: "A qualified professional with an 88% ATS resume score consistently reaches final interview rounds but does not receive offers. Despite positive feedback from hiring teams, the repeated rejections have led to self-doubt, compulsive application behavior, and emotional exhaustion.",
    issuesIdentified: ["Career Frustration", "Rejection Sensitivity", "Imposter Syndrome", "Burnout", "External Validation Dependency"],
    clinicalApproach: "CBT cognitive restructuring addressed the personalization of rejections. ACT values clarification helped separate professional identity from employment status. Behavioral activation was used to balance job searching with restorative activities.",
    outcome: "Client reframed rejections as systemic factors (budget freezes, internal candidates) rather than personal inadequacy. Implemented structured application limits and dedicated time to skill-building projects that restored a sense of competence.",
    keyInsight: "Job search fatigue creates a unique form of burnout where competence is repeatedly demonstrated but not rewarded, leading to learned helplessness that requires targeted cognitive intervention."
  },
  {
    id: 4,
    title: "Social Comparison & Life Timeline",
    category: "Self-Esteem / Life Transitions",
    severity: "moderate",
    scenario: "A 32-year-old compares their life progress unfavorably to peers who are married, homeowners, or parents. They describe feeling 'behind' and experience shame about their career trajectory. Social media usage amplifies distress.",
    issuesIdentified: ["Social Comparison", "Imposter Syndrome", "Life Transition Anxiety", "Should Statements", "Social Media Impact"],
    clinicalApproach: "ACT acceptance strategies were applied to help the client sit with uncertainty about life direction. CBT identified 'should' statements and arbitrary social timelines. Behavioral experiments included a social media reduction protocol.",
    outcome: "Client identified that the 'should be further along' narrative was culturally constructed rather than personally meaningful. Reduced social media use by 60% and redirected energy toward personally defined goals.",
    keyInsight: "The 'behind in life' narrative is one of the most common drivers of depression in adults aged 28-40. It almost always reflects internalized cultural scripts rather than genuine personal failure."
  },
  {
    id: 5,
    title: "Workplace Burnout Syndrome",
    category: "Burnout / Depression",
    severity: "high",
    scenario: "An employee reports inability to feel excitement about any activity, chronic exhaustion unrelieved by rest, cynicism toward work, and withdrawal from social connections. Hobbies now feel like obligations. They describe 'going through the motions' for months.",
    issuesIdentified: ["Burnout Syndrome", "Anhedonia", "Emotional Exhaustion", "Depersonalization", "Reduced Personal Accomplishment"],
    clinicalApproach: "The three-component burnout model (Maslach) was applied: emotional exhaustion, depersonalization, and reduced accomplishment. DBT distress tolerance skills addressed immediate coping while behavioral activation targeted the anhedonia cycle.",
    outcome: "Client identified that rest alone doesn't resolve burnout—structural changes to workload and boundaries were necessary. Gradual reintroduction of mastery and pleasure activities restored engagement.",
    keyInsight: "Burnout is not laziness or weakness. It's the result of sustained demand exceeding sustained capacity. Recovery requires both reduced demand and restored meaning, not just 'time off.'"
  },
  {
    id: 6,
    title: "Relationship Communication Breakdown",
    category: "Relationship Issues / Attachment",
    severity: "moderate",
    scenario: "A couple reports repetitive arguments where one partner feels unheard and the other feels they are always compromising. Both describe emotional withdrawal after conflicts and uncertainty about long-term compatibility.",
    issuesIdentified: ["Pursue-Withdraw Dynamic", "Anxious-Avoidant Attachment Pairing", "Communication Deficit", "Emotional Flooding", "Conflict Avoidance"],
    clinicalApproach: "Attachment theory lens identified the pursue-withdraw cycle. Gottman Method principles (soft startup, repair attempts, turning toward) were introduced. Each partner's attachment needs were validated and translated for the other.",
    outcome: "Partners identified their roles in the conflict cycle and developed a structured repair protocol. The 'always compromising' partner recognized avoidance as a response to emotional flooding rather than genuine flexibility.",
    keyInsight: "Most relationship 'communication problems' are actually attachment security problems. When both partners feel emotionally safe, communication naturally improves."
  },
  {
    id: 7,
    title: "Grief and the 'Move On' Pressure",
    category: "Grief / Loss",
    severity: "high",
    scenario: "An individual who lost a parent 8 months ago reports feeling pressured by friends and family to 'move on' and 'get back to normal.' They experience guilt about both grieving too much and not grieving enough, with anniversary dates triggering intense waves of sadness.",
    issuesIdentified: ["Complicated Grief", "Disenfranchised Grief", "Guilt", "Social Pressure", "Anniversary Reactions"],
    clinicalApproach: "Dual Process Model of grief was applied, normalizing oscillation between loss-oriented and restoration-oriented coping. The client's grief timeline was validated as non-linear. ACT acceptance of painful emotions replaced avoidance strategies.",
    outcome: "Client gave themselves permission to grieve without a deadline. Identified that the 'move on' pressure from others reflected their discomfort, not a genuine assessment of the client's wellbeing.",
    keyInsight: "Grief has no timeline. The pressure to 'move on' almost always comes from others' discomfort with grief rather than any clinical recommendation. Allowing grief to exist alongside daily functioning is the healthiest approach."
  },
  {
    id: 8,
    title: "Crisis Text Detection and Safety Protocol",
    category: "Crisis Intervention / Safety",
    severity: "high",
    scenario: "Based on research from AI-based behavioral health safety filters, text-based conversations were analyzed for indicators of acute mental health crises including suicidal ideation, self-harm references, and acute psychological distress markers.",
    issuesIdentified: ["Crisis Detection Accuracy", "Natural Language Understanding of Distress", "False Positive Reduction", "Safety Protocol Triggers"],
    clinicalApproach: "Multi-layered NLP classification combining sentiment analysis, keyword detection, and contextual understanding. The system prioritizes safety (high recall for true crises) while minimizing false positives that could lead to alert fatigue. Clinical validation against established suicide risk assessment tools.",
    outcome: "The research demonstrates that AI systems can reliably identify crisis-level language in text conversations with high sensitivity. Integration with human escalation protocols ensures appropriate clinical follow-up.",
    keyInsight: "AI safety filters must balance sensitivity with specificity. Over-triggering reduces trust, while under-triggering risks missing genuine crises. The optimal approach combines AI detection with clear escalation pathways to human professionals."
  },
];

export default function CaseStudies() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-secondary text-secondary-deep text-sm font-medium mb-4">
              <FlaskConical className="w-4 h-4" />
              Clinical Evidence Board
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              Case Studies & Research
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Evidence-based clinical scenarios demonstrating how VoxLibre's AI analysis framework identifies patterns
              and provides therapeutic guidance across diverse mental health presentations.
            </p>
          </motion.div>

          {/* Research Sources */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-8 p-4 rounded-xl bg-muted/50 border border-border/50"
          >
            <h3 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
              <Brain className="w-4 h-4 text-primary" />
              Research Framework
            </h3>
            <p className="text-xs text-muted-foreground mb-2">
              These case studies are informed by established clinical datasets and research methodologies:
            </p>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>• <strong>AI-Based Behavioral Health Safety Filter</strong> — Research on identifying mental health crises in text-based conversations (ResearchGate, 2024)</li>
              <li>• <strong>Psychology Dataset</strong> — Comprehensive therapeutic Q&A dataset for training mental health AI models (HuggingFace)</li>
              <li>• <strong>Clinical Frameworks:</strong> CBT (Beck), DBT (Linehan), ACT (Hayes), Attachment Theory (Bowlby), Burnout Model (Maslach)</li>
            </ul>
          </motion.div>

          {/* Case Studies */}
          <div className="space-y-8">
            {caseStudies.map((study, i) => (
              <motion.div
                key={study.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }}
                className="rounded-2xl bg-card border border-border/50 overflow-hidden"
              >
                {/* Header */}
                <div className="p-5 border-b border-border/50 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-muted-foreground">CASE #{study.id}</span>
                    <h2 className="font-display text-lg font-semibold text-foreground">{study.title}</h2>
                  </div>
                  <span className={cn(
                    "px-2 py-1 text-xs font-semibold rounded-lg uppercase",
                    study.severity === "high" ? "bg-destructive/10 text-destructive" :
                    study.severity === "moderate" ? "bg-warning/10 text-warning" :
                    "bg-muted text-muted-foreground"
                  )}>
                    {study.severity} severity
                  </span>
                </div>

                <div className="p-5 space-y-4">
                  {/* Category */}
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium text-primary">{study.category}</span>
                  </div>

                  {/* Scenario */}
                  <div>
                    <h4 className="text-sm font-semibold text-foreground mb-1 flex items-center gap-2">
                      <Users className="w-4 h-4" /> Presentation
                    </h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">{study.scenario}</p>
                  </div>

                  {/* Issues */}
                  <div>
                    <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" /> Issues Identified
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {study.issuesIdentified.map((issue) => (
                        <span key={issue} className="px-2 py-1 text-xs rounded-full bg-primary-soft text-primary border border-primary/20">
                          {issue}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Clinical Approach */}
                  <div>
                    <h4 className="text-sm font-semibold text-foreground mb-1 flex items-center gap-2">
                      <Brain className="w-4 h-4" /> Clinical Approach
                    </h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">{study.clinicalApproach}</p>
                  </div>

                  {/* Outcome */}
                  <div>
                    <h4 className="text-sm font-semibold text-foreground mb-1 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4" /> Outcome
                    </h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">{study.outcome}</p>
                  </div>

                  {/* Key Insight */}
                  <div className="p-4 rounded-xl bg-primary-soft/50 border border-primary/10">
                    <h4 className="text-sm font-semibold text-foreground mb-1 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-primary" /> Key Clinical Insight
                    </h4>
                    <p className="text-sm text-foreground leading-relaxed italic">{study.keyInsight}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Footer Disclaimer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-12 p-4 rounded-xl bg-muted/50 border border-border/50 text-center"
          >
            <p className="text-xs text-muted-foreground leading-relaxed">
              All case studies are generated using anonymized research datasets and synthetic clinical scenarios. 
              No real user data from VoxLibre is used for public demonstrations.
            </p>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
