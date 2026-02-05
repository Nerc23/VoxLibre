import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  BarChart3, Shield, Mic, MessageCircle, TrendingUp, Calendar, 
  Target, Award, ArrowRight, Plus, ArrowLeft, Trash2, CheckCircle
} from "lucide-react";
import { cn } from "@/lib/utils";

// Type definitions
interface Activity {
  id: string;
  type: "analysis" | "vent" | "chat" | "journal";
  title: string;
  date: string;
  score: number | null;
  timestamp: Date;
}

interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: Date;
}

interface ProgressMetrics {
  week: { boundaries: number; patterns: number; selfCare: number; stress: number };
  month: { boundaries: number; patterns: number; selfCare: number; stress: number };
  all: { boundaries: number; patterns: number; selfCare: number; stress: number };
}

// Demo data
const allActivities: Activity[] = [
  { id: "1", type: "analysis", title: "Issue Analysis: Family Chat", date: "Today, 2:30 PM", score: 85, timestamp: new Date() },
  { id: "2", type: "vent", title: "Vocal Vent Session", date: "Yesterday, 8:15 PM", score: 72, timestamp: new Date(Date.now() - 86400000) },
  { id: "3", type: "chat", title: "AI Chat: Setting Boundaries", date: "2 days ago", score: null, timestamp: new Date(Date.now() - 172800000) },
  { id: "4", type: "journal", title: "Journal Entry: Reflection", date: "3 days ago", score: null, timestamp: new Date(Date.now() - 259200000) },
  { id: "5", type: "analysis", title: "Issue Analysis: Work Email", date: "4 days ago", score: 78, timestamp: new Date(Date.now() - 345600000) },
  { id: "6", type: "chat", title: "AI Chat: Career Guidance", date: "5 days ago", score: null, timestamp: new Date(Date.now() - 432000000) },
  { id: "7", type: "vent", title: "Vocal Vent: Job Frustration", date: "1 week ago", score: 65, timestamp: new Date(Date.now() - 604800000) },
  { id: "8", type: "journal", title: "Journal Entry: Goals", date: "1 week ago", score: null, timestamp: new Date(Date.now() - 691200000) },
];

const progressByTimeframe: ProgressMetrics = {
  week: { boundaries: 3, patterns: 5, selfCare: 2, stress: 4 },
  month: { boundaries: 12, patterns: 28, selfCare: 7, stress: 15 },
  all: { boundaries: 45, patterns: 120, selfCare: 30, stress: 60 },
};

const targets = {
  week: { boundaries: 5, patterns: 10, selfCare: 5, stress: 5 },
  month: { boundaries: 20, patterns: 50, selfCare: 30, stress: 25 },
  all: { boundaries: 100, patterns: 200, selfCare: 100, stress: 100 },
};

const achievements = [
  { icon: Shield, label: "First FOG Detection", unlocked: true },
  { icon: Mic, label: "Voice of Clarity", unlocked: true },
  { icon: Target, label: "Boundary Master", unlocked: false },
  { icon: Award, label: "7-Day Streak", unlocked: false },
];

type ViewState = "dashboard" | "all-activity" | "add-task";

export default function Dashboard() {
  const [timeframe, setTimeframe] = useState<"week" | "month" | "all">("week");
  const [view, setView] = useState<ViewState>("dashboard");
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem("voxlibre_tasks");
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed.map((t: any) => ({ ...t, createdAt: new Date(t.createdAt) }));
    }
    return [
      { id: "1", text: "Save R100 this week", completed: true, createdAt: new Date() },
      { id: "2", text: "Set one boundary", completed: true, createdAt: new Date() },
      { id: "3", text: "Apply for 1 job", completed: false, createdAt: new Date() },
      { id: "4", text: "Practice saying \"no\"", completed: false, createdAt: new Date() },
    ];
  });
  const [newTaskText, setNewTaskText] = useState("");

  useEffect(() => {
    localStorage.setItem("voxlibre_tasks", JSON.stringify(tasks));
  }, [tasks]);

  const currentMetrics = progressByTimeframe[timeframe];
  const currentTargets = targets[timeframe];

  const progressMetrics = [
    { label: "Boundaries Set", value: currentMetrics.boundaries, target: currentTargets.boundaries, color: "bg-primary" },
    { label: "Patterns Identified", value: currentMetrics.patterns, target: currentTargets.patterns, color: "bg-fog-fear" },
    { label: "Days of Self-Care", value: currentMetrics.selfCare, target: currentTargets.selfCare, color: "bg-success" },
    { label: "Stress Recognized", value: currentMetrics.stress, target: currentTargets.stress, color: "bg-warning" },
  ];

  const addTask = () => {
    if (!newTaskText.trim()) return;
    const newTask: Task = {
      id: Date.now().toString(),
      text: newTaskText,
      completed: false,
      createdAt: new Date(),
    };
    setTasks([...tasks, newTask]);
    setNewTaskText("");
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  if (view === "all-activity") {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 pt-24 pb-16">
          <div className="container mx-auto px-4 max-w-4xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Button
                variant="ghost"
                onClick={() => setView("dashboard")}
                className="mb-6"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>

              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-secondary-deep" />
                </div>
                <div>
                  <h1 className="font-display text-2xl font-bold">All Activity</h1>
                  <p className="text-muted-foreground">Your complete activity history</p>
                </div>
              </div>

              <div className="space-y-3">
                {allActivities.map((activity) => (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center justify-between p-4 rounded-xl bg-card border border-border/50 hover:border-border transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "w-10 h-10 rounded-lg flex items-center justify-center",
                        activity.type === "analysis" ? "bg-primary-soft text-primary" :
                        activity.type === "vent" ? "bg-secondary text-secondary-deep" :
                        activity.type === "journal" ? "bg-fog-guilt/10 text-fog-guilt" :
                        "bg-accent text-accent-foreground"
                      )}>
                        {activity.type === "analysis" ? <Shield className="w-5 h-5" /> :
                         activity.type === "vent" ? <Mic className="w-5 h-5" /> :
                         activity.type === "journal" ? <Calendar className="w-5 h-5" /> :
                         <MessageCircle className="w-5 h-5" />}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{activity.title}</p>
                        <p className="text-sm text-muted-foreground">{activity.date}</p>
                      </div>
                    </div>
                    {activity.score && (
                      <span className="text-lg font-semibold text-primary">{activity.score}%</span>
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (view === "add-task") {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 pt-24 pb-16">
          <div className="container mx-auto px-4 max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Button
                variant="ghost"
                onClick={() => setView("dashboard")}
                className="mb-6"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>

              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                  <Target className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h1 className="font-display text-2xl font-bold">Freedom Roadmap</h1>
                  <p className="text-muted-foreground">Manage your tasks toward independence</p>
                </div>
              </div>

              {/* Add New Task */}
              <div className="p-6 rounded-2xl bg-card border border-border/50 mb-6">
                <h2 className="font-display text-lg font-semibold mb-4">Add New Task</h2>
                <div className="flex gap-3">
                  <Input
                    value={newTaskText}
                    onChange={(e) => setNewTaskText(e.target.value)}
                    placeholder="Enter a new task..."
                    onKeyDown={(e) => e.key === "Enter" && addTask()}
                    className="flex-1"
                  />
                  <Button onClick={addTask} disabled={!newTaskText.trim()}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Task
                  </Button>
                </div>
              </div>

              {/* Task List */}
              <div className="p-6 rounded-2xl bg-card border border-border/50">
                <h2 className="font-display text-lg font-semibold mb-4">Your Tasks</h2>
                <div className="space-y-3">
                  <AnimatePresence>
                    {tasks.map((task) => (
                      <motion.div
                        key={task.id}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 group"
                      >
                        <button
                          onClick={() => toggleTask(task.id)}
                          className={cn(
                            "w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all",
                            task.completed
                              ? "bg-success border-success"
                              : "border-muted-foreground/30 hover:border-primary"
                          )}
                        >
                          {task.completed && <CheckCircle className="w-4 h-4 text-success-foreground" />}
                        </button>
                        <span className={cn(
                          "flex-1 text-sm",
                          task.completed && "line-through text-muted-foreground"
                        )}>
                          {task.text}
                        </span>
                        <button
                          onClick={() => deleteTask(task.id)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-destructive/10 rounded"
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {tasks.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">
                    No tasks yet. Add your first task above!
                  </p>
                )}
              </div>
            </motion.div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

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
                          style={{ width: `${Math.min(100, (metric.value / metric.target) * 100)}%` }}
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
                  {allActivities.slice(0, 3).map((activity, i) => (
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

                <Button 
                  variant="ghost" 
                  className="w-full mt-4 text-muted-foreground"
                  onClick={() => setView("all-activity")}
                >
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
                  {tasks.slice(0, 4).map((task) => (
                    <div 
                      key={task.id} 
                      className="flex items-center gap-2 text-sm cursor-pointer"
                      onClick={() => toggleTask(task.id)}
                    >
                      <div className={cn(
                        "w-5 h-5 rounded-full flex items-center justify-center transition-colors",
                        task.completed ? "bg-success" : "border-2 border-muted-foreground/30"
                      )}>
                        {task.completed && <Check className="w-3 h-3 text-success-foreground" />}
                      </div>
                      <span className={cn(
                        task.completed && "line-through text-muted-foreground"
                      )}>
                        {task.text}
                      </span>
                    </div>
                  ))}
                </div>

                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full mt-4"
                  onClick={() => setView("add-task")}
                >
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
