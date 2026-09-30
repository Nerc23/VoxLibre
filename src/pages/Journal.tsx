import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { motion, AnimatePresence } from "framer-motion";
import { 
  BookOpen, Plus, Lock, Eye, Brain, Share2, Trash2, 
  ChevronLeft, Calendar, Save, Sparkles, X, AlertTriangle,
  Mail, MessageCircle as WhatsAppIcon, Copy, Check
} from "lucide-react";
import { cn } from "@/lib/utils";
import { detectIssues, therapeuticResponses, type DetectedIssue } from "@/lib/issueAnalysis";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

interface JournalEntry {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  allowAIAnalysis: boolean;
  isShared: boolean;
  analysis?: {
    issues: DetectedIssue[];
    insight: string;
    task: string;
  };
}

export default function Journal() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editAllowAI, setEditAllowAI] = useState(false);
  const [editShared, setEditShared] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showShareOptions, setShowShareOptions] = useState(false);
  const [copiedToClipboard, setCopiedToClipboard] = useState(false);

  // Remove legacy shared-device storage so entries never leak between accounts
  useEffect(() => {
    localStorage.removeItem("voxlibre_journal");
  }, []);

  // Load only the signed-in user's entries
  useEffect(() => {
    setEntries([]);
    setSelectedEntry(null);
    if (!user) return;
    (async () => {
      const { data, error } = await supabase
        .from("journal_entries")
        .select("*")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false });
      if (error) {
        toast.error("Could not load your journal.");
        return;
      }
      setEntries((data || []).map((row) => {
        let analysis: JournalEntry["analysis"];
        try { analysis = row.ai_insights ? JSON.parse(row.ai_insights) : undefined; } catch { analysis = undefined; }
        return {
          id: row.id,
          title: row.title,
          content: row.content,
          createdAt: new Date(row.created_at),
          updatedAt: new Date(row.updated_at),
          allowAIAnalysis: !!row.allow_ai_analysis,
          isShared: !!row.is_shared,
          analysis,
        };
      }));
    })();
  }, [user?.id]);

  const createNewEntry = () => {
    const newEntry: JournalEntry = {
      id: `new-${Date.now()}`,
      title: "",
      content: "",
      createdAt: new Date(),
      updatedAt: new Date(),
      allowAIAnalysis: false,
      isShared: false
    };
    setSelectedEntry(newEntry);
    setEditTitle("");
    setEditContent("");
    setEditAllowAI(false);
    setEditShared(false);
    setIsEditing(true);
    setShowAnalysis(false);
    setShowShareOptions(false);
  };

  const openEntry = (entry: JournalEntry) => {
    setSelectedEntry(entry);
    setEditTitle(entry.title);
    setEditContent(entry.content);
    setEditAllowAI(entry.allowAIAnalysis);
    setEditShared(entry.isShared);
    setIsEditing(false);
    setShowAnalysis(false);
    setShowShareOptions(false);
  };

  const saveEntry = async () => {
    if (!selectedEntry) return;
    if (!user) { toast.error("Please sign in to save journal entries."); return; }
    const title = editTitle || `Entry from ${new Date().toLocaleDateString()}`;
    const payload = {
      title,
      content: editContent,
      allow_ai_analysis: editAllowAI,
      is_shared: editShared,
    };

    let savedId = selectedEntry.id;
    if (selectedEntry.id.startsWith("new-")) {
      const { data, error } = await supabase
        .from("journal_entries")
        .insert({ ...payload, user_id: user.id })
        .select("id")
        .single();
      if (error || !data) { toast.error("Could not save entry."); return; }
      savedId = data.id;
    } else {
      const { error } = await supabase
        .from("journal_entries")
        .update(payload)
        .eq("id", selectedEntry.id)
        .eq("user_id", user.id);
      if (error) { toast.error("Could not save entry."); return; }
    }

    const updatedEntry: JournalEntry = {
      ...selectedEntry,
      id: savedId,
      title,
      content: editContent,
      updatedAt: new Date(),
      allowAIAnalysis: editAllowAI,
      isShared: editShared
    };

    const exists = entries.some(e => e.id === selectedEntry.id);
    if (exists) {
      setEntries(prev => prev.map(e => e.id === selectedEntry.id ? updatedEntry : e));
    } else {
      setEntries(prev => [updatedEntry, ...prev]);
    }
    
    setSelectedEntry(updatedEntry);
    setIsEditing(false);
    toast.success("Entry saved");
    
    if (editShared) {
      setShowShareOptions(true);
    }
  };

  const deleteEntry = async (id: string) => {
    if (!id.startsWith("new-") && user) {
      const { error } = await supabase.from("journal_entries").delete().eq("id", id).eq("user_id", user.id);
      if (error) { toast.error("Could not delete entry."); return; }
    }
    setEntries(prev => prev.filter(e => e.id !== id));
    if (selectedEntry?.id === id) {
      setSelectedEntry(null);
    }
  };

  const analyzeEntry = async () => {
    if (!selectedEntry || !editAllowAI) return;
    
    setIsAnalyzing(true);
    
    try {
      const { data, error } = await supabase.functions.invoke("analyze-journal", {
        body: { content: editContent || selectedEntry.content }
      });

      let analysis;
      if (error || !data?.success) {
        console.error("Journal analysis error:", error || data?.error);
        // Fallback to local analysis
        const issues = detectIssues(editContent || selectedEntry.content);
        const primaryIssue = issues[0];
        const response = primaryIssue ? therapeuticResponses[primaryIssue.category] : null;
        analysis = {
          issues,
          insight: response?.insight || "Take time to reflect on your feelings. Writing them down is a powerful first step.",
          task: response?.task || "Continue journaling regularly. Consistent reflection builds self-awareness."
        };
      } else {
        analysis = {
          issues: data.analysis.issues || detectIssues(editContent || selectedEntry.content),
          insight: data.analysis.insight || "Take time to reflect on your feelings.",
          task: data.analysis.task || "Continue journaling regularly."
        };
      }

      const updatedEntry: JournalEntry = {
        ...selectedEntry,
        analysis,
        allowAIAnalysis: editAllowAI,
        title: editTitle || selectedEntry.title,
        content: editContent,
        updatedAt: new Date()
      };

      setEntries(prev => prev.map(e => e.id === selectedEntry.id ? updatedEntry : e));
      if (user && !selectedEntry.id.startsWith("new-")) {
        await supabase.from("journal_entries")
          .update({ ai_insights: JSON.stringify(analysis), allow_ai_analysis: editAllowAI })
          .eq("id", selectedEntry.id).eq("user_id", user.id);
      }
      setSelectedEntry(updatedEntry);
      setShowAnalysis(true);

      // Log activity
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          await supabase.from("activity_log").insert({
            user_id: user.id,
            activity_type: "journal",
            description: `Journal Analysis: ${editTitle || "Untitled Entry"}`,
          });
        }
      } catch (logErr) {
        console.error("Activity log error:", logErr);
      }
    } catch (err) {
      console.error("Analysis failed:", err);
      toast.error("Analysis failed. Please try again.");
    }
    
    setIsAnalyzing(false);
  };

  const shareViaWhatsApp = () => {
    if (!selectedEntry) return;
    const text = `*${selectedEntry.title || "Journal Entry"}*\n\n${selectedEntry.content}`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  const shareViaEmail = () => {
    if (!selectedEntry) return;
    const subject = encodeURIComponent(selectedEntry.title || "Journal Entry");
    const body = encodeURIComponent(selectedEntry.content);
    const url = `mailto:?subject=${subject}&body=${body}`;
    window.open(url, "_blank");
  };

  const copyToClipboard = async () => {
    if (!selectedEntry) return;
    const text = `${selectedEntry.title || "Journal Entry"}\n\n${selectedEntry.content}`;
    await navigator.clipboard.writeText(text);
    setCopiedToClipboard(true);
    setTimeout(() => setCopiedToClipboard(false), 2000);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high": return "bg-destructive/10 text-destructive border-destructive/30";
      case "moderate": return "bg-warning/10 text-warning-foreground border-warning/30";
      default: return "bg-muted text-muted-foreground border-border";
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col lg:flex-row gap-6 max-w-6xl mx-auto">
            {/* Sidebar - Entry List */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={cn(
                "lg:w-80 flex-shrink-0",
                selectedEntry && "hidden lg:block"
              )}
            >
              <div className="bg-card rounded-2xl border border-border/50 p-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-primary" />
                    <h2 className="font-display font-semibold">Journal</h2>
                  </div>
                  <Button size="sm" onClick={createNewEntry}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>

                <div className="space-y-2 max-h-[60vh] overflow-y-auto">
                  {entries.length === 0 ? (
                    <div className="text-center py-8">
                      <BookOpen className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                      <p className="text-sm text-muted-foreground">No entries yet</p>
                      <p className="text-xs text-muted-foreground/70 mt-1">Start writing to capture your thoughts</p>
                    </div>
                  ) : (
                    entries.map(entry => (
                      <button
                        key={entry.id}
                        onClick={() => openEntry(entry)}
                        className={cn(
                          "w-full text-left p-3 rounded-xl transition-all",
                          selectedEntry?.id === entry.id
                            ? "bg-primary-soft border border-primary/20"
                            : "hover:bg-muted border border-transparent"
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium text-sm truncate">
                              {entry.title || "Untitled Entry"}
                            </h3>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {entry.updatedAt.toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-1">
                            {entry.allowAIAnalysis && (
                              <Brain className="w-3 h-3 text-primary" />
                            )}
                            {entry.isShared ? (
                              <Eye className="w-3 h-3 text-secondary-deep" />
                            ) : (
                              <Lock className="w-3 h-3 text-muted-foreground" />
                            )}
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                          {entry.content || "No content"}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </motion.div>

            {/* Main Content */}
            <div className="flex-1">
              <AnimatePresence mode="wait">
                {selectedEntry ? (
                  <motion.div
                    key="editor"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="bg-card rounded-2xl border border-border/50 overflow-hidden"
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 border-b border-border/50">
                      <button
                        onClick={() => setSelectedEntry(null)}
                        className="lg:hidden flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        Back
                      </button>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                          {selectedEntry.createdAt.toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {!isEditing ? (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setIsEditing(true)}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteEntry(selectedEntry.id)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setIsEditing(false);
                                setEditTitle(selectedEntry.title);
                                setEditContent(selectedEntry.content);
                              }}
                            >
                              Cancel
                            </Button>
                            <Button size="sm" onClick={saveEntry}>
                              <Save className="w-4 h-4 mr-1" />
                              Save
                            </Button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-6">
                      {isEditing ? (
                        <div className="space-y-4">
                          <Input
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            placeholder="Entry title..."
                            className="text-lg font-display border-0 px-0 focus-visible:ring-0 bg-transparent"
                          />
                          <Textarea
                            value={editContent}
                            onChange={(e) => setEditContent(e.target.value)}
                            placeholder="Write your thoughts here..."
                            className="min-h-[300px] resize-none border-0 px-0 focus-visible:ring-0 bg-transparent"
                          />

                          {/* Privacy Controls */}
                          <div className="pt-4 border-t border-border/50 space-y-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <Brain className="w-5 h-5 text-primary" />
                                <div>
                                  <p className="text-sm font-medium">Allow VoxLibre Analysis</p>
                                  <p className="text-xs text-muted-foreground">
                                    Get insights and patterns from your entry
                                  </p>
                                </div>
                              </div>
                              <Switch
                                checked={editAllowAI}
                                onCheckedChange={setEditAllowAI}
                              />
                            </div>

                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <Share2 className="w-5 h-5 text-secondary-deep" />
                                <div>
                                  <p className="text-sm font-medium">Share with Others</p>
                                  <p className="text-xs text-muted-foreground">
                                    Enable sharing options for this entry
                                  </p>
                                </div>
                              </div>
                              <Switch
                                checked={editShared}
                                onCheckedChange={setEditShared}
                              />
                            </div>

                            {!editAllowAI && (
                              <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                                <Lock className="w-4 h-4 text-muted-foreground" />
                                <p className="text-xs text-muted-foreground">
                                  This entry is completely private. VoxLibre will not read or analyze it.
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div>
                          <h1 className="text-xl font-display font-semibold mb-4">
                            {selectedEntry.title || "Untitled Entry"}
                          </h1>
                          <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
                            {selectedEntry.content || "No content yet."}
                          </div>

                          {/* Share Options */}
                          {selectedEntry.isShared && (
                            <div className="mt-6 pt-4 border-t border-border/50">
                              <div className="flex items-center gap-2 mb-3">
                                <Share2 className="w-4 h-4 text-secondary-deep" />
                                <span className="text-sm font-medium">Share this entry</span>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={shareViaWhatsApp}
                                  className="gap-2"
                                >
                                  <WhatsAppIcon className="w-4 h-4 text-green-600" />
                                  WhatsApp
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={shareViaEmail}
                                  className="gap-2"
                                >
                                  <Mail className="w-4 h-4 text-blue-600" />
                                  Email
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={copyToClipboard}
                                  className="gap-2"
                                >
                                  {copiedToClipboard ? (
                                    <>
                                      <Check className="w-4 h-4 text-success" />
                                      Copied!
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-4 h-4" />
                                      Copy
                                    </>
                                  )}
                                </Button>
                              </div>
                            </div>
                          )}

                          {/* Analysis Section */}
                          {selectedEntry.allowAIAnalysis && (
                            <div className="mt-8 pt-6 border-t border-border/50">
                              {!showAnalysis && !selectedEntry.analysis ? (
                                <Button
                                  onClick={analyzeEntry}
                                  disabled={isAnalyzing || !selectedEntry.content}
                                  className="w-full"
                                >
                                  {isAnalyzing ? (
                                    <>Analyzing...</>
                                  ) : (
                                    <>
                                      <Sparkles className="w-4 h-4 mr-2" />
                                      Get VoxLibre Insights
                                    </>
                                  )}
                                </Button>
                              ) : (
                                <motion.div
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  className="space-y-4"
                                >
                                  <div className="flex items-center justify-between">
                                    <h3 className="font-medium flex items-center gap-2">
                                      <Brain className="w-4 h-4 text-primary" />
                                      VoxLibre Analysis
                                    </h3>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => setShowAnalysis(false)}
                                    >
                                      <X className="w-4 h-4" />
                                    </Button>
                                  </div>

                                  {selectedEntry.analysis?.issues && selectedEntry.analysis.issues.length > 0 && (
                                    <div className="flex flex-wrap gap-2">
                                      {selectedEntry.analysis.issues.map((issue, i) => (
                                        <span
                                          key={i}
                                          className={cn(
                                            "px-2 py-1 text-xs rounded-full border",
                                            getSeverityColor(issue.severity)
                                          )}
                                        >
                                          {issue.label}
                                        </span>
                                      ))}
                                    </div>
                                  )}

                                  <div className="p-4 bg-muted/50 rounded-xl">
                                    <h4 className="text-sm font-medium mb-2">💡 Insight</h4>
                                    <p className="text-sm text-muted-foreground">
                                      {selectedEntry.analysis?.insight}
                                    </p>
                                  </div>

                                  <div className="p-4 bg-primary-soft rounded-xl">
                                    <h4 className="text-sm font-medium mb-2">🎯 Suggested Action</h4>
                                    <p className="text-sm">
                                      {selectedEntry.analysis?.task}
                                    </p>
                                  </div>

                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={analyzeEntry}
                                    disabled={isAnalyzing}
                                  >
                                    <Sparkles className="w-3 h-3 mr-1" />
                                    Re-analyze
                                  </Button>
                                </motion.div>
                              )}
                            </div>
                          )}

                          {/* Privacy Status */}
                          <div className="mt-6 flex items-center gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              {selectedEntry.allowAIAnalysis ? (
                                <>
                                  <Brain className="w-3 h-3" />
                                  AI Analysis Enabled
                                </>
                              ) : (
                                <>
                                  <Lock className="w-3 h-3" />
                                  Private
                                </>
                              )}
                            </span>
                            <span className="flex items-center gap-1">
                              {selectedEntry.isShared ? (
                                <>
                                  <Eye className="w-3 h-3" />
                                  Sharing Enabled
                                </>
                              ) : (
                                <>
                                  <Lock className="w-3 h-3" />
                                  Not Shared
                                </>
                              )}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="bg-card rounded-2xl border border-border/50 p-12 text-center"
                  >
                    <BookOpen className="w-16 h-16 text-muted-foreground/20 mx-auto mb-4" />
                    <h2 className="font-display text-xl font-semibold mb-2">Your Private Journal</h2>
                    <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                      Write freely without judgment. Your thoughts are private by default. 
                      You control when—and if—VoxLibre analyzes your entries.
                    </p>
                    <Button onClick={createNewEntry}>
                      <Plus className="w-4 h-4 mr-2" />
                      Start Writing
                    </Button>

                    <div className="mt-8 grid sm:grid-cols-3 gap-4 text-left max-w-2xl mx-auto">
                      <div className="p-4 bg-muted/50 rounded-xl">
                        <Lock className="w-5 h-5 text-primary mb-2" />
                        <h3 className="font-medium text-sm">Private by Default</h3>
                        <p className="text-xs text-muted-foreground mt-1">
                          All entries are encrypted and only you can access them.
                        </p>
                      </div>
                      <div className="p-4 bg-muted/50 rounded-xl">
                        <Brain className="w-5 h-5 text-primary mb-2" />
                        <h3 className="font-medium text-sm">Optional Analysis</h3>
                        <p className="text-xs text-muted-foreground mt-1">
                          Choose when VoxLibre can read and provide insights.
                        </p>
                      </div>
                      <div className="p-4 bg-muted/50 rounded-xl">
                        <Share2 className="w-5 h-5 text-primary mb-2" />
                        <h3 className="font-medium text-sm">Selective Sharing</h3>
                        <p className="text-xs text-muted-foreground mt-1">
                          Share via WhatsApp, email, or copy when you're ready.
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
