import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  BarChart3, Shield, Mic, MessageCircle, TrendingUp, Calendar, 
  Target, Award, ArrowRight, Plus
} from "lucide-react";
import { cn } from "@/lib/utils";

// Demo data
const recentActivity = [
  { type: "analysis", title: "FOG Analysis: Family Chat", date: "Today, 2:30 PM", score: 85 },
  { type: "vent", title: "Vocal Vent Session", date: "Yesterday, 8:15 PM", score: 72 },
  { type: "chat", title: "AI Chat: Setting Boundaries", date: "2 days ago", score: null },
];

const progressMetrics = [
  { label: "Boundaries Set", value: 12, target: 20, color: "bg-primary" },
  { label: "FOG Patterns Identified", value: 28, target: 50, color: "bg-fog-fear" },
  { label: "Days of Self-Care", value: 7, target: 30, color: "bg-success" },
  { label: "Stress Recognized", value: 15, target: 25, color: "bg-warning" },
];

const achievements = [
  { icon: Shield, label: "First FOG Detection", unlocked: true },
  { icon: Mic, label: "Voice of Clarity", unlocked: true },
  { icon: Target, label: "Boundary Master", unlocked: false },
  { icon: Award, label: "7-Day Streak", unlocked: false },
];

export default function Dashboard() {
  const [timeframe, setTimeframe] = useState<"week" | "month" | "all">("week");

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
              Your Sanctuary
            </h1>
            <p className="text-muted-foreground">
              Track your growth, celebrate wins, and continue your journey.
            </p>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8"
          >
            <QuickActionCard
              icon={Shield}
              label="New Analysis"
              description="Analyze a conversation"
              href="/analyzer"
              color="primary"
            />
            <QuickActionCard
              icon={Mic}
              label="Record Vent"
              description="Voice your thoughts"
              href="/vocal-vent"
              color="secondary"
            />
            <QuickActionCard
              icon={MessageCircle}
              label="Start Chat"
              description="Talk to your AI coach"
              href="/chat"
              color="accent"
            />
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Progress Overview */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="p-6 rounded-2xl bg-card border border-border/50 shadow-soft"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary-soft flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-primary" />
                    </div>
                    <h2 className="font-display text-xl font-semibold">Your Progress</h2>
                  </div>
                  <div className="flex gap-1">
                    {(["week", "month", "all"] as const).map((t) => (
                      <button
                        key={t}
                        onClick={() => setTimeframe(t)}
                        className={cn(
                          "px-3 py-1 text-xs rounded-full transition-colors",
                          timeframe === t
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:bg-muted"
                        )}
                      >
                        {t === "week" ? "Week" : t === "month" ? "Month" : "All Time"}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {progressMetrics.map((metric) => (
                    <div key={metric.label} className="p-4 rounded-xl bg-muted/50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-muted-foreground">{metric.label}</span>
                        <span className="text-lg font-bold text-foreground">
                          {metric.value}/{metric.target}
                        </span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className={cn("h-2 rounded-full transition-all duration-500", metric.color)}
                          style={{ width: `${(metric.value / metric.target) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Recent Activity */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="p-6 rounded-2xl bg-card border border-border/50 shadow-soft"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-secondary-deep" />
                  </div>
                  <h2 className="font-display text-xl font-semibold">Recent Activity</h2>
                </div>

                <div className="space-y-3">
                  {recentActivity.map((activity, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-3 rounded-xl bg-muted/50 hover:bg-muted transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-8 h-8 rounded-lg flex items-center justify-center",
                          activity.type === "analysis" ? "bg-primary-soft text-primary" :
                          activity.type === "vent" ? "bg-secondary text-secondary-deep" :
                          "bg-accent text-accent-foreground"
                        )}>
                          {activity.type === "analysis" ? <Shield className="w-4 h-4" /> :
                           activity.type === "vent" ? <Mic className="w-4 h-4" /> :
                           <MessageCircle className="w-4 h-4" />}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">{activity.title}</p>
                          <p className="text-xs text-muted-foreground">{activity.date}</p>
                        </div>
                      </div>
                      {activity.score && (
                        <span className="text-sm font-semibold text-primary">{activity.score}%</span>
                      )}
                    </div>
                  ))}
                </div>

                <Button variant="ghost" className="w-full mt-4 text-muted-foreground">
                  View All Activity
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </motion.div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Achievements */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="p-6 rounded-2xl bg-card border border-border/50 shadow-soft"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
                    <Award className="w-5 h-5 text-warning" />
                  </div>
                  <h2 className="font-display text-lg font-semibold">Achievements</h2>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {achievements.map((achievement, i) => (
                    <div
                      key={i}
                      className={cn(
                        "p-3 rounded-xl text-center transition-all",
                        achievement.unlocked
                          ? "bg-primary-soft"
                          : "bg-muted/50 opacity-50"
                      )}
                    >
                      <achievement.icon className={cn(
                        "w-6 h-6 mx-auto mb-1",
                        achievement.unlocked ? "text-primary" : "text-muted-foreground"
                      )} />
                      <p className="text-xs text-muted-foreground">{achievement.label}</p>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Freedom Roadmap */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/10 border border-border/50"
              >
                <h2 className="font-display text-lg font-semibold mb-2">Freedom Roadmap</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Small steps toward physical and emotional independence.
                </p>
                
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-5 h-5 rounded-full bg-success flex items-center justify-center">
                      <Check className="w-3 h-3 text-success-foreground" />
                    </div>
                    <span className="line-through text-muted-foreground">Save R100 this week</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-5 h-5 rounded-full bg-success flex items-center justify-center">
                      <Check className="w-3 h-3 text-success-foreground" />
                    </div>
                    <span className="line-through text-muted-foreground">Set one boundary</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-5 h-5 rounded-full border-2 border-muted-foreground/30" />
                    <span className="text-foreground">Apply for 1 job</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-5 h-5 rounded-full border-2 border-muted-foreground/30" />
                    <span className="text-foreground">Practice saying "no"</span>
                  </div>
                </div>

                <Button variant="outline" size="sm" className="w-full mt-4">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Task
                </Button>
              </motion.div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function QuickActionCard({
  icon: Icon,
  label,
  description,
  href,
  color,
}: {
  icon: React.ElementType;
  label: string;
  description: string;
  href: string;
  color: "primary" | "secondary" | "accent";
}) {
  const colors = {
    primary: "bg-primary-soft text-primary hover:bg-primary hover:text-primary-foreground",
    secondary: "bg-secondary text-secondary-deep hover:bg-secondary-deep hover:text-secondary",
    accent: "bg-accent text-accent-foreground hover:bg-primary-soft hover:text-primary",
  };

  return (
    <Link
      to={href}
      className={cn(
        "flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 group",
        colors[color]
      )}
    >
      <div className="w-12 h-12 rounded-xl bg-card/50 flex items-center justify-center group-hover:bg-card/80 transition-colors">
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <h3 className="font-semibold">{label}</h3>
        <p className="text-sm opacity-80">{description}</p>
      </div>
    </Link>
  );
}

function Check(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" {...props}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
