import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { motion } from "framer-motion";
import { 
  User, Mail, Save, Loader2, Trash2, AlertTriangle, 
  CheckCircle, ArrowLeft 
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function Profile() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (user) {
      loadProfile();
    }
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const { data: profile, error } = await supabase
        .from("profiles")
        .select("display_name, email")
        .eq("user_id", user.id)
        .single();

      if (error && error.code !== "PGRST116") {
        console.error("Error loading profile:", error);
      }

      setDisplayName(profile?.display_name || user.user_metadata?.display_name || "");
      setEmail(profile?.email || user.email || "");
    } catch (error) {
      console.error("Error:", error);
    }
    setIsLoading(false);
  };

  const handleSave = async () => {
    if (!user) return;
    
    setIsSaving(true);
    try {
      // Update profile in database
      const { error: profileError } = await supabase
        .from("profiles")
        .upsert({
          user_id: user.id,
          display_name: displayName,
          email: email,
          updated_at: new Date().toISOString(),
        }, { onConflict: "user_id" });

      if (profileError) throw profileError;

      // Update user metadata
      const { error: authError } = await supabase.auth.updateUser({
        data: { display_name: displayName }
      });

      if (authError) throw authError;

      toast.success("Profile updated successfully!");
      setHasChanges(false);
    } catch (error) {
      console.error("Error saving profile:", error);
      toast.error("Failed to update profile");
    }
    setIsSaving(false);
  };

  const handleDeleteData = async () => {
    if (!user) return;
    
    setIsDeleting(true);
    try {
      // Delete all user data from various tables
      await Promise.all([
        supabase.from("journal_entries").delete().eq("user_id", user.id),
        supabase.from("vocal_vents").delete().eq("user_id", user.id),
        supabase.from("activity_log").delete().eq("user_id", user.id),
        supabase.from("user_tasks").delete().eq("user_id", user.id),
      ]);

      // Clear local storage
      localStorage.removeItem("voxlibre_journal");
      localStorage.removeItem("voxlibre_tasks");

      toast.success("All your data has been deleted. You're starting fresh!");
      
      // Log activity
      await supabase.from("activity_log").insert({
        user_id: user.id,
        activity_type: "data_reset",
        description: "User requested data deletion and fresh start",
      });

    } catch (error) {
      console.error("Error deleting data:", error);
      toast.error("Failed to delete some data. Please try again.");
    }
    setIsDeleting(false);
  };

  const handleInputChange = (setter: (value: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setter(e.target.value);
    setHasChanges(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 pt-24 pb-16 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </main>
        <Footer />
      </div>
    );
  }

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
              onClick={() => navigate(-1)}
              className="mb-6"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>

            <div className="flex items-center gap-4 mb-8">
              <div className="w-16 h-16 rounded-full bg-primary-soft flex items-center justify-center">
                <User className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h1 className="font-display text-2xl font-bold">Your Profile</h1>
                <p className="text-muted-foreground">Manage your account settings</p>
              </div>
            </div>

            {/* Profile Form */}
            <div className="p-6 rounded-2xl bg-card border border-border/50 mb-6">
              <h2 className="font-display text-lg font-semibold mb-4">Personal Information</h2>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="displayName">Display Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="displayName"
                      placeholder="Your name"
                      value={displayName}
                      onChange={handleInputChange(setDisplayName)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={handleInputChange(setEmail)}
                      className="pl-10"
                      disabled // Email changes require verification
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Email address cannot be changed directly. Contact support if needed.
                  </p>
                </div>

                <Button 
                  onClick={handleSave} 
                  disabled={!hasChanges || isSaving}
                  className="w-full sm:w-auto"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save Changes
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Data Management */}
            <div className="p-6 rounded-2xl bg-card border border-destructive/20 mb-6">
              <h2 className="font-display text-lg font-semibold mb-2 text-destructive flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Data Management
              </h2>
              <p className="text-sm text-muted-foreground mb-4">
                Delete all your stored data and start fresh. This will remove all journal entries, 
                vocal vents, activity history, and tasks. This action cannot be undone.
              </p>
              
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" disabled={isDeleting}>
                    {isDeleting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Deleting...
                      </>
                    ) : (
                      <>
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete All My Data
                      </>
                    )}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete all your:
                      <ul className="list-disc list-inside mt-2 space-y-1">
                        <li>Journal entries and AI insights</li>
                        <li>Vocal vent recordings and analyses</li>
                        <li>Activity history and progress tracking</li>
                        <li>Tasks and freedom roadmap data</li>
                      </ul>
                      <p className="mt-3 font-medium">This action cannot be undone.</p>
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction 
                      onClick={handleDeleteData}
                      className="bg-destructive hover:bg-destructive/90"
                    >
                      Yes, Delete Everything
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>

            {/* Account Info */}
            <div className="p-6 rounded-2xl bg-muted/50">
              <h3 className="font-medium text-sm mb-2">Account Created</h3>
              <p className="text-muted-foreground text-sm">
                {user?.created_at ? new Date(user.created_at).toLocaleDateString() : "Unknown"}
              </p>
            </div>
          </motion.div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
