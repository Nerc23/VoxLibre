import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  BarChart3, Shield, Mic, MessageCircle, TrendingUp, Calendar, 
  Target, Award, ArrowRight, Plus, ArrowLeft, Trash2, CheckCircle,
  Flame, Edit2, Save, X, BookOpen
} from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

// Type definitions
interface Activity {
  id: string;
  type: "analysis" | "vent" | "chat" | "journal";
  title: string;
  date: string;
  timestamp: Date;
  description: string;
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

type ViewState = "dashboard" | "all-activity" | "add-task";

export default function Dashboard() {
  const { user } = useAuth();
  const [timeframe, setTimeframe] = useState<"week" | "month" | "all">("week");
  const [view, setView] = useState<ViewState>("dashboard");
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoadingActivities, setIsLoadingActivities] = useState(true);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskText, setNewTaskText] = useState("");
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTaskText, setEditingTaskText] = useState("");
  const [currentStreak, setCurrentStreak] = useState(0);

  // Fetch activities from database
  useEffect(() => {
    if (user) {
      fetchActivities();
      fetchTasks();
      calculateStreak();
    }
  }, [user]);

  const fetchActivities = async () => {
    if (!user) return;
    
    setIsLoadingActivities(true);
    try {
      const { data, error } = await supabase
        .from("activity_log")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;

      const formattedActivities: Activity[] = (data || []).map((item) => ({
        id: item.id,
        type: item.activity_type as Activity["type"],
        title: item.description,
        date: formatRelativeDate(new Date(item.created_at)),
        timestamp: new Date(item.created_at),
        description: item.description,
      }));

      setActivities(formattedActivities);
    } catch (error) {
      console.error("Error fetching activities:", error);
    }
    setIsLoadingActivities(false);
  };

  const fetchTasks = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from("user_tasks")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const formattedTasks: Task[] = (data || []).map((item) => ({
        id: item.id,
        text: item.title,
        completed: item.completed || false,
        createdAt: new Date(item.created_at),
      }));

      setTasks(formattedTasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      // Fallback to localStorage
      const saved = localStorage.getItem("voxlibre_tasks");
      if (saved) {
        const parsed = JSON.parse(saved);
        setTasks(parsed.map((t: any) => ({ ...t, createdAt: new Date(t.createdAt) })));
      }
    }
  };

  const calculateStreak = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from("activity_log")
        .select("created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      if (!data || data.length === 0) {
        setCurrentStreak(0);
        return;
      }

      // Group activities by day
      const activityDays = new Set<string>();
      data.forEach((item) => {
        const date = new Date(item.created_at);
        activityDays.add(date.toDateString());
      });

      // Count consecutive days from today
      let streak = 0;
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      for (let i = 0; i < 365; i++) {
        const checkDate = new Date(today);
        checkDate.setDate(today.getDate() - i);
        
        if (activityDays.has(checkDate.toDateString())) {
          streak++;
        } else if (i > 0) {
          break;
        }
      }

      setCurrentStreak(streak);
    } catch (error) {
      console.error("Error calculating streak:", error);
    }
  };

  const formatRelativeDate = (date: Date): string => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor(diffMs / (1000 * 60));

    if (diffMinutes < 1) return "Just now";
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  // Calculate progress metrics from real activities
  const getProgressMetrics = (): ProgressMetrics => {
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const countByTimeframe = (filterDate?: Date) => {
      const filtered = filterDate 
        ? activities.filter(a => a.timestamp >= filterDate)
        : activities;
      
      return {
        boundaries: filtered.filter(a => a.type === "analysis" || a.type === "vent" || a.type === "journal").length,
        patterns: filtered.length,
        selfCare: filtered.filter(a => a.type === "journal" || a.type === "vent").length,
        stress: filtered.filter(a => a.type === "chat" || a.type === "analysis").length,
      };
    };

    return {
      week: countByTimeframe(oneWeekAgo),
      month: countByTimeframe(oneMonthAgo),
      all: countByTimeframe(),
    };
  };

  const progressByTimeframe = getProgressMetrics();

  const targets = {
    week: { boundaries: 5, patterns: 10, selfCare: 5, stress: 5 },
    month: { boundaries: 20, patterns: 50, selfCare: 30, stress: 25 },
    all: { boundaries: 100, patterns: 200, selfCare: 100, stress: 100 },
  };

  const achievements = [
    { icon: Shield, label: "First Analysis", unlocked: activities.some(a => a.type === "analysis") },
    { icon: Mic, label: "Voice of Clarity", unlocked: activities.some(a => a.type === "vent") },
    { icon: Target, label: "Boundary Master", unlocked: progressByTimeframe.all.boundaries >= 10 },
    { icon: Award, label: "7-Day Streak", unlocked: currentStreak >= 7 },
  ];

  const currentMetrics = progressByTimeframe[timeframe];
  const currentTargets = targets[timeframe];

  const progressMetrics = [
    { label: "Analyses", value: currentMetrics.boundaries, target: currentTargets.boundaries, color: "bg-sky" },
    { label: "Activities", value: currentMetrics.patterns, target: currentTargets.patterns, color: "bg-blush" },
    { label: "Self-Care", value: currentMetrics.selfCare, target: currentTargets.selfCare, color: "bg-success" },
    { label: "Support Sessions", value: currentMetrics.stress, target: currentTargets.stress, color: "bg-sunny" },
  ];

  const addTask = async () => {
    if (!newTaskText.trim() || !user) return;
    
    try {
      const { data, error } = await supabase
        .from("user_tasks")
        .insert({
          user_id: user.id,
          title: newTaskText,
          completed: false,
        })
        .select()
        .single();

      if (error) throw error;

      const newTask: Task = {
        id: data.id,
        text: data.title,
        completed: false,
        createdAt: new Date(data.created_at),
      };
      setTasks([newTask, ...tasks]);
      setNewTaskText("");
      toast.success("Task added!");
    } catch (error) {
      console.error("Error adding task:", error);
      toast.error("Failed to add task");
    }
  };

  const toggleTask = async (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    try {
      const { error } = await supabase
        .from("user_tasks")
        .update({ completed: !task.completed })
        .eq("id", id);

      if (error) throw error;

      setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    } catch (error) {
      console.error("Error toggling task:", error);
    }
  };

  const deleteTask = async (id: string) => {
    try {
      const { error } = await supabase
        .from("user_tasks")
        .delete()
        .eq("id", id);

      if (error) throw error;

      setTasks(tasks.filter(t => t.id !== id));
      toast.success("Task deleted");
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  };

  const startEditTask = (task: Task) => {
    setEditingTaskId(task.id);
    setEditingTaskText(task.text);
  };

  const saveEditTask = async () => {
    if (!editingTaskId || !editingTaskText.trim()) return;

    try {
      const { error } = await supabase
        .from("user_tasks")
        .update({ title: editingTaskText })
        .eq("id", editingTaskId);

      if (error) throw error;

      setTasks(tasks.map(t => t.id === editingTaskId ? { ...t, text: editingTaskText } : t));
      setEditingTaskId(null);
      setEditingTaskText("");
      toast.success("Task updated");
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const cancelEditTask = () => {
    setEditingTaskId(null);
    setEditingTaskText("");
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
                  <p className="text-muted-foreground">Your complete activity history ({activities.length} activities)</p>
                </div>
              </div>

              {activities.length === 0 ? (
                <div className="text-center py-12 bg-card rounded-2xl border border-border/50">
                  <Calendar className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                  <h3 className="font-medium text-lg mb-2">No Activity Yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Start using VoxLibre to see your activity here
                  </p>
                  <Button asChild>
                    <Link to="/analyzer">Start Analyzing</Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {activities.map((activity) => (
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
                           activity.type === "journal" ? <BookOpen className="w-5 h-5" /> :
                           <MessageCircle className="w-5 h-5" />}
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{activity.title}</p>
                          <p className="text-sm text-muted-foreground">{activity.date}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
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
                <h2 className="font-display text-lg font-semibold mb-4">Your Tasks ({tasks.length})</h2>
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
                            "w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all flex-shrink-0",
                            task.completed
                              ? "bg-success border-success"
                              : "border-muted-foreground/30 hover:border-primary"
                          )}
                        >
                          {task.completed && <CheckCircle className="w-4 h-4 text-success-foreground" />}
                        </button>
                        
                        {editingTaskId === task.id ? (
                          <div className="flex-1 flex items-center gap-2">
                            <Input
                              value={editingTaskText}
                              onChange={(e) => setEditingTaskText(e.target.value)}
                              onKeyDown={(e) => e.key === "Enter" && saveEditTask()}
                              className="flex-1"
                              autoFocus
                            />
                            <Button size="sm" onClick={saveEditTask}>
                              <Save className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="ghost" onClick={cancelEditTask}>
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        ) : (
                          <>
                            <span className={cn(
                              "flex-1 text-sm",
                              task.completed && "line-through text-muted-foreground"
                            )}>
                              {task.text}
                            </span>
                            <button
                              onClick={() => startEditTask(task)}
                              className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-primary/10 rounded"
                            >
                              <Edit2 className="w-4 h-4 text-primary" />
                            </button>
                            <button
                              onClick={() => deleteTask(task.id)}
                              className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-destructive/10 rounded"
                            >
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </button>
                          </>
                        )}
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

          {/* Daily Streak */}
          {currentStreak > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-orange-500/10 to-red-500/10 border border-orange-500/20"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                  <Flame className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{currentStreak} Day Streak!</p>
                  <p className="text-sm text-muted-foreground">Keep it going—you're building healthy habits</p>
                </div>
              </div>
            </motion.div>
          )}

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

                {isLoadingActivities ? (
                  <div className="text-center py-8">
                    <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Loading activities...</p>
                  </div>
                ) : activities.length === 0 ? (
                  <div className="text-center py-8">
                    <Calendar className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-muted-foreground">No activities yet</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Start using VoxLibre to track your progress
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {activities.slice(0, 4).map((activity, i) => (
                      <div
                        key={activity.id}
                        className="flex items-center justify-between p-3 rounded-xl bg-muted/50 hover:bg-muted transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "w-8 h-8 rounded-lg flex items-center justify-center",
                            activity.type === "analysis" ? "bg-primary-soft text-primary" :
                            activity.type === "vent" ? "bg-secondary text-secondary-deep" :
                            activity.type === "journal" ? "bg-fog-guilt/10 text-fog-guilt" :
                            "bg-accent text-accent-foreground"
                          )}>
                            {activity.type === "analysis" ? <Shield className="w-4 h-4" /> :
                             activity.type === "vent" ? <Mic className="w-4 h-4" /> :
                             activity.type === "journal" ? <BookOpen className="w-4 h-4" /> :
                             <MessageCircle className="w-4 h-4" />}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-foreground">{activity.title}</p>
                            <p className="text-xs text-muted-foreground">{activity.date}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activities.length > 0 && (
                  <Button
                    variant="ghost"
                    className="w-full mt-4"
                    onClick={() => setView("all-activity")}
                  >
                    View All Activity
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                )}
              </motion.div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Freedom Roadmap */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="p-6 rounded-2xl bg-card border border-border/50 shadow-soft"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                      <Target className="w-5 h-5 text-primary" />
                    </div>
                    <h2 className="font-display text-lg font-semibold">Freedom Roadmap</h2>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => setView("add-task")}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>

                <div className="space-y-2">
                  {tasks.slice(0, 4).map((task) => (
                    <div key={task.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 group">
                      <button
                        onClick={() => toggleTask(task.id)}
                        className={cn(
                          "w-5 h-5 rounded-full flex items-center justify-center border-2 transition-all flex-shrink-0",
                          task.completed
                            ? "bg-success border-success"
                            : "border-muted-foreground/30 hover:border-primary"
                        )}
                      >
                        {task.completed && <CheckCircle className="w-3 h-3 text-success-foreground" />}
                      </button>
                      <span className={cn(
                        "text-sm flex-1",
                        task.completed && "line-through text-muted-foreground"
                      )}>
                        {task.text}
                      </span>
                    </div>
                  ))}
                </div>

                {tasks.length === 0 && (
                  <p className="text-center text-sm text-muted-foreground py-4">
                    Add tasks from AI suggestions
                  </p>
                )}

                <Button
                  variant="outline"
                  className="w-full mt-4"
                  onClick={() => setView("add-task")}
                >
                  Manage Tasks
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </motion.div>

              {/* Achievements */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="p-6 rounded-2xl bg-card border border-border/50 shadow-soft"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
                    <Award className="w-5 h-5 text-warning" />
                  </div>
                  <h2 className="font-display text-lg font-semibold">Achievements</h2>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {achievements.map((achievement) => (
                    <div
                      key={achievement.label}
                      className={cn(
                        "flex flex-col items-center p-3 rounded-xl text-center transition-all",
                        achievement.unlocked
                          ? "bg-warning/10"
                          : "bg-muted/50 opacity-50"
                      )}
                    >
                      <achievement.icon className={cn(
                        "w-6 h-6 mb-2",
                        achievement.unlocked ? "text-warning" : "text-muted-foreground"
                      )} />
                      <span className="text-xs font-medium">{achievement.label}</span>
                    </div>
                  ))}
                </div>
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
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  description: string;
  href: string;
  color: "primary" | "secondary" | "accent";
}) {
  return (
    <Link
      to={href}
      className={cn(
        "flex items-center gap-4 p-4 rounded-2xl transition-all",
        "bg-card border border-border/50 hover:border-border hover:shadow-soft",
        "group"
      )}
    >
      <div className={cn(
        "w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105",
        color === "primary" ? "bg-primary-soft" :
        color === "secondary" ? "bg-secondary" :
        "bg-accent"
      )}>
        <Icon className={cn(
          "w-6 h-6",
          color === "primary" ? "text-primary" :
          color === "secondary" ? "text-secondary-deep" :
          "text-accent-foreground"
        )} />
      </div>
      <div>
        <h3 className="font-medium text-foreground">{label}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <ArrowRight className="w-4 h-4 text-muted-foreground ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
    </Link>
  );
}
