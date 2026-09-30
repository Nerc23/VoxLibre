import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, Square, Play, Pause, Upload, Loader2, AlertCircle, TrendingUp, User, Sparkles, Phone, Brain, Heart, Scale, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";


interface VocalVentResult {
  summary: string;
  primaryIssue: string;
  emotionalTone: string;
  stressTriggers: { topic: string; intensity: string }[];
  realityCheck: string;
  deeperInsight: string;
  script: string;
  actionableTask: string;
  followUpQuestion: string;
}

export default function VocalVent() {
  const navigate = useNavigate();
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [transcript, setTranscript] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<VocalVentResult | null>(null);
  const [waveformBars, setWaveformBars] = useState<number[]>(Array(20).fill(0.3));
  const [micPermission, setMicPermission] = useState<"prompt" | "granted" | "denied">("prompt");
  const [speechSupported, setSpeechSupported] = useState(true);
  const [detectedLanguage, setDetectedLanguage] = useState<string>("");
  
  const recognitionRef = useRef<any>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const isRecordingRef = useRef(false);
  const isPausedRef = useRef(false);
  const transcriptRef = useRef("");

  const MAX_RECORDING_TIME = 300; // 5 minutes in seconds

  useEffect(() => {
    // Check for Speech Recognition support
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
    }

    // Check initial permission status
    navigator.permissions?.query({ name: 'microphone' as PermissionName }).then((result) => {
      setMicPermission(result.state as "prompt" | "granted" | "denied");
      result.onchange = () => {
        setMicPermission(result.state as "prompt" | "granted" | "denied");
      };
    }).catch(() => {
      // Permissions API not supported, will check on first use
    });

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (recognitionRef.current) recognitionRef.current.stop();
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      // Get microphone access for visualization
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      setMicPermission("granted");
      
      // Set up audio analyzer for waveform
      const audioContext = new AudioContext();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      analyserRef.current = analyser;

      // Set up Speech Recognition
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        toast.error("Speech recognition is not supported in your browser");
        return;
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 3;
      
      // Auto-detect user's browser/system language for region-aware recognition
      const browserLang = navigator.language || navigator.languages?.[0] || 'en-US';
      recognition.lang = browserLang;
      setDetectedLanguage(browserLang);

      let finalTranscript = "";

      recognition.onresult = (event) => {
        let interimTranscript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const t = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += t + " ";
          } else {
            interimTranscript += t;
          }
        }
        const fullTranscript = finalTranscript + interimTranscript;
        transcriptRef.current = fullTranscript;
        setTranscript(fullTranscript);
      };

      recognition.onerror = (event: any) => {
        console.error("Speech recognition error:", event.error);
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          setMicPermission("denied");
          toast.error("Microphone access denied. Please enable it in your browser settings.");
        } else if (event.error === "no-speech") {
          // Don't stop — just keep listening silently
          console.log("No speech detected, continuing to listen...");
        } else if (event.error === "network") {
          toast.error("Network error during speech recognition. Please check your connection.");
        } else if (event.error === "audio-capture") {
          toast.error("No microphone detected. Please connect a microphone and try again.");
        }
      };

      recognition.onend = () => {
        // Restart if still recording and not paused
        if (isRecordingRef.current && !isPausedRef.current) {
          try {
            recognition.start();
          } catch (e) {
            // Already started
          }
        }
      };

      recognitionRef.current = recognition;
      recognition.start();

      isRecordingRef.current = true;
      setIsRecording(true);
      setIsPaused(false);
      isPausedRef.current = false;
      setTranscript("");
      transcriptRef.current = "";

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => {
          if (prev >= MAX_RECORDING_TIME) {
            stopRecording();
            return prev;
          }
          return prev + 1;
        });
      }, 1000);

      // Start waveform animation
      const updateWaveform = () => {
        if (analyserRef.current) {
          const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
          analyserRef.current.getByteFrequencyData(dataArray);
          
          const bars = Array.from(dataArray.slice(0, 20)).map(
            (value) => Math.max(0.1, value / 255)
          );
          setWaveformBars(bars);
        }
        animationFrameRef.current = requestAnimationFrame(updateWaveform);
      };
      updateWaveform();

    } catch (error) {
      console.error("Error accessing microphone:", error);
      setMicPermission("denied");
      toast.error("Unable to access microphone. Please check your browser permissions.");
    }
  };

  const stopRecording = () => {
    // Update refs FIRST to prevent race conditions in onend handler
    isRecordingRef.current = false;
    isPausedRef.current = false;
    
    // Stop recognition safely
    try {
      recognitionRef.current?.stop();
    } catch (e) {
      console.error("Error stopping recognition:", e);
    }
    recognitionRef.current = null;
    
    // Stop media stream
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    
    // Update state
    setIsRecording(false);
    setIsPaused(false);
    
    // Clear timers and animations
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    setWaveformBars(Array(20).fill(0.3));

    // Make sure the final transcript is reflected in the UI
    const captured = transcriptRef.current.trim();
    setTranscript(captured);

    if (!captured) {
      toast.error("We couldn't hear anything. Check your microphone and try recording again.");
    } else {
      toast.success("Recording stopped. Tap Analyse when you're ready.");
    }
  };


  const togglePause = () => {
    if (isPaused) {
      // Resume recording — update refs BEFORE starting recognition
      isPausedRef.current = false;
      setIsPaused(false);
      
      // Clear any existing timer first to prevent race conditions
      if (timerRef.current) clearInterval(timerRef.current);
      
      // Recognition may still be shutting down — retry briefly if it isn't ready
      const tryResume = (attempt = 0) => {
        try {
          recognitionRef.current?.start();
        } catch (e) {
          if (attempt < 5) {
            setTimeout(() => tryResume(attempt + 1), 200);
          } else {
            console.error("Error resuming recognition:", e);
          }
        }
      };
      tryResume();

      
      // Resume timer
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => {
          if (prev >= MAX_RECORDING_TIME) {
            stopRecording();
            return prev;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      // Pause recording — update refs BEFORE stopping recognition
      isPausedRef.current = true;
      setIsPaused(true);
      
      // Clear timer first to prevent race conditions
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      
      try {
        recognitionRef.current?.stop();
      } catch (e) {
        console.error("Error pausing recognition:", e);
      }
    }
  };

  const processTranscript = async () => {
    if (!transcript.trim()) {
      toast.error("No speech detected. Please try recording again.");
      return;
    }
    
    setIsProcessing(true);
    
    try {
      const { data, error } = await supabase.functions.invoke("analyze-vocal-vent", {
        body: { 
          transcript: transcript.trim(),
          durationSeconds: recordingTime,
          detectedLanguage: detectedLanguage || navigator.language || 'en-US'
        }
      });

      if (error) {
        throw error;
      }

      if (data?.success && data?.analysis) {
        const analysis = data.analysis;
        setResult({
          summary: analysis.summary || `You spoke for ${formatTime(recordingTime)} about what's on your mind.`,
          primaryIssue: analysis.primaryIssue || "general concern",
          emotionalTone: analysis.emotionalTone || "Processing",
          stressTriggers: analysis.stressTriggers || [],
          realityCheck: analysis.realityCheck || "Your feelings are valid and deserve attention.",
          deeperInsight: analysis.deeperInsight || "Taking time to express yourself vocally is a powerful form of self-care.",
          script: analysis.script || "I'm allowed to feel what I'm feeling. My emotions are valid.",
          actionableTask: analysis.actionableTask || "Take a few deep breaths and acknowledge what you've expressed.",
          followUpQuestion: analysis.followUpQuestion || "What would feel like a small step forward from here?",
        });

        // Save the session and log activity
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            await supabase.from("vocal_vents").insert({
              user_id: user.id,
              transcript: transcript.trim(),
              duration_seconds: recordingTime,
              analysis: JSON.stringify(analysis),
              detected_issues: analysis.stressTriggers || [],
            });
            await supabase.from("activity_log").insert({
              user_id: user.id,
              activity_type: "vent",
              description: `Vocal Vent: ${analysis.primaryIssue || "Voice session"} (${formatTime(recordingTime)})`,
            });
          }
        } catch (logErr) {
          console.error("Save/activity log error:", logErr);
        }

      } else {
        throw new Error("Invalid response from analysis");
      }
    } catch (error) {
      console.error("Error analyzing:", error);
      toast.error("Failed to analyze your recording. Please try again.");
    }
    
    setIsProcessing(false);
  };

  const resetRecording = () => {
    setTranscript("");
    transcriptRef.current = "";
    setResult(null);
    setRecordingTime(0);
  };

  const handleQuestionClick = (question: string) => {
    sessionStorage.setItem('analyzerContext', JSON.stringify({
      fromAnalyzer: true,
      source: "Vocal Vent",
      originalInput: transcript.trim(),
      question,
      summary: result
        ? `Primary issue: ${result.primaryIssue}\nSummary: ${result.summary}\nReality check: ${result.realityCheck}\nActionable task: ${result.actionableTask}`
        : "",
      detectedIssues: result?.primaryIssue ? [result.primaryIssue] : [],
    }));
    navigate('/chat');
  };


  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (!speechSupported) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 pt-24 pb-16 flex items-center justify-center">
          <div className="text-center p-8">
            <AlertCircle className="w-16 h-16 text-warning mx-auto mb-4" />
            <h1 className="text-2xl font-bold mb-2">Browser Not Supported</h1>
            <p className="text-muted-foreground">
              Your browser doesn't support speech recognition. Please try Chrome, Edge, or Safari.
            </p>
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
            className="text-center max-w-2xl mx-auto mb-12"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-secondary text-secondary-deep text-sm font-medium mb-4">
              <Mic className="w-4 h-4" />
              Vocal Vent
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              Speak Your Truth
            </h1>
            <p className="text-muted-foreground">
              Record up to 5 minutes. Speak freely about what's on your mind—career frustrations, 
              relationship issues, anxiety, or anything else. Our AI will analyze and provide support.
            </p>
          </motion.div>

          <div className="max-w-2xl mx-auto">
            {/* Microphone Permission Request */}
            {micPermission === "denied" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-center mb-6"
              >
                <AlertCircle className="w-8 h-8 text-destructive mx-auto mb-2" />
                <p className="text-sm text-destructive font-medium">Microphone Access Denied</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Please enable microphone access in your browser settings to use Vocal Vent.
                </p>
              </motion.div>
            )}

            {/* Recording Interface */}
            {!result && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="p-8 rounded-3xl bg-card border border-border/50 shadow-medium"
              >
                {/* Waveform Display */}
                <div className="h-24 flex items-center justify-center gap-1 mb-8">
                  {waveformBars.map((height, i) => (
                    <motion.div
                      key={i}
                      className={cn(
                        "w-2 rounded-full",
                        isRecording && !isPaused ? "bg-primary" : "bg-muted-foreground/30"
                      )}
                      animate={{ 
                        height: `${height * 80}px`,
                        opacity: isRecording && !isPaused ? 1 : 0.5
                      }}
                      transition={{ 
                        duration: 0.1,
                        delay: i * 0.02
                      }}
                    />
                  ))}
                </div>

                {/* Timer */}
                <div className="text-center mb-8">
                  <span className="font-mono text-4xl font-bold text-foreground">
                    {formatTime(recordingTime)}
                  </span>
                  <p className="text-sm text-muted-foreground mt-1">
                    / {formatTime(MAX_RECORDING_TIME)} max
                  </p>
                </div>

                {/* Live Transcript Preview */}
                {transcript && (
                  <div className="mb-6 p-4 rounded-xl bg-muted/50 max-h-32 overflow-y-auto">
                    <p className="text-sm text-muted-foreground">
                      {transcript}
                    </p>
                  </div>
                )}

                {/* Controls */}
                <div className="flex items-center justify-center gap-4">
                  {!isRecording && !transcript && (
                    <Button
                      size="lg"
                      onClick={startRecording}
                      disabled={micPermission === "denied"}
                      className="w-16 h-16 rounded-full shadow-glow"
                    >
                      <Mic className="w-6 h-6" />
                    </Button>
                  )}

                  {isRecording && (
                    <>
                      <Button
                        size="lg"
                        variant="outline"
                        onClick={togglePause}
                        className="w-14 h-14 rounded-full"
                      >
                        {isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
                      </Button>
                      <Button
                        size="lg"
                        variant="destructive"
                        onClick={stopRecording}
                        className="w-16 h-16 rounded-full"
                      >
                        <Square className="w-6 h-6" />
                      </Button>
                    </>
                  )}

                  {transcript && !isRecording && !isProcessing && (
                    <>
                      <Button variant="outline" onClick={resetRecording}>
                        Record Again
                      </Button>
                      <Button onClick={processTranscript} className="shadow-glow">
                        <Upload className="w-4 h-4 mr-2" />
                        Analyse
                      </Button>
                    </>
                  )}

                  {isProcessing && (
                    <div className="flex flex-col items-center gap-3">
                      <Loader2 className="w-8 h-8 animate-spin text-primary" />
                      <p className="text-muted-foreground">Analyzing your thoughts...</p>
                    </div>
                  )}
                </div>

                {/* Status */}
                {isRecording && (
                  <div className="text-center mt-6 space-y-1">
                    <p className="text-sm text-muted-foreground">
                      {isPaused ? "Recording paused" : "Recording... Speak freely, we're listening"}
                    </p>
                  </div>
                )}

                {/* Permission prompt */}
                {micPermission === "prompt" && !isRecording && !transcript && (
                  <p className="text-center text-xs text-muted-foreground mt-6">
                    Click the microphone button to grant access and start recording
                  </p>
                )}
              </motion.div>
            )}

            {/* Results */}
            <AnimatePresence mode="wait">
              {result && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  {/* Summary Card */}
                  <ResultCard
                    icon={<User className="w-5 h-5" />}
                    title="Your Vent Summary"
                    iconBg="bg-secondary"
                    iconColor="text-secondary-deep"
                  >
                    <p className="text-foreground leading-relaxed">{result.summary}</p>
                    <div className="mt-3 flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-primary-soft text-primary text-sm font-medium">
                        {result.primaryIssue.replace(/_/g, " ")}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-muted text-muted-foreground text-sm">
                        {result.emotionalTone}
                      </span>
                    </div>
                  </ResultCard>

                  {/* Reality Check */}
                  <ResultCard
                    icon={<Scale className="w-5 h-5" />}
                    title="The Reality Check"
                    iconBg="bg-primary-soft"
                    iconColor="text-primary"
                  >
                    <p className="text-foreground leading-relaxed">{result.realityCheck}</p>
                  </ResultCard>

                  {/* Stress Triggers */}
                  {result.stressTriggers.length > 0 && (
                    <ResultCard
                      icon={<TrendingUp className="w-5 h-5" />}
                      title="Stress Patterns Detected"
                      iconBg="bg-warning/10"
                      iconColor="text-warning"
                    >
                      <div className="space-y-2">
                        {result.stressTriggers.map((trigger, i) => (
                          <div key={i} className="flex items-center gap-3">
                            <span className={cn(
                              "px-2 py-1 rounded-md text-xs font-medium uppercase",
                              trigger.intensity === "high" ? "bg-destructive/10 text-destructive" :
                              trigger.intensity === "medium" ? "bg-warning/10 text-warning" :
                              "bg-muted text-muted-foreground"
                            )}>
                              {trigger.intensity}
                            </span>
                            <span className="text-muted-foreground">{trigger.topic}</span>
                          </div>
                        ))}
                      </div>
                    </ResultCard>
                  )}

                  {/* Deeper Insight */}
                  <ResultCard
                    icon={<Brain className="w-5 h-5" />}
                    title="Deeper Insight"
                    iconBg="bg-fog-guilt/10"
                    iconColor="text-fog-guilt"
                  >
                    <p className="text-foreground leading-relaxed">{result.deeperInsight}</p>
                  </ResultCard>

                  {/* Big Age Script */}
                  <ResultCard
                    icon={<Sparkles className="w-5 h-5" />}
                    title="Your Big Age Script"
                    iconBg="bg-secondary"
                    iconColor="text-secondary-deep"
                  >
                    <p className="text-foreground leading-relaxed font-medium italic">
                      "{result.script}"
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      Use this direct statement to set boundaries and reclaim your power.
                    </p>
                  </ResultCard>

                  {/* Actionable Task */}
                  <ResultCard
                    icon={<Heart className="w-5 h-5" />}
                    title="Actionable Task"
                    iconBg="bg-success/10"
                    iconColor="text-success"
                  >
                    <p className="text-foreground leading-relaxed">{result.actionableTask}</p>
                  </ResultCard>

                  {/* Follow-up Question */}
                  <ResultCard
                    icon={<Sparkles className="w-5 h-5" />}
                    title="Let's Go Deeper"
                    iconBg="bg-fog-guilt/10"
                    iconColor="text-fog-guilt"
                  >
                    <button
                      onClick={() => handleQuestionClick(result.followUpQuestion)}
                      className="w-full text-left p-3 rounded-xl bg-muted/50 hover:bg-muted transition-colors flex items-start justify-between gap-3 group"
                    >
                      <span className="text-foreground leading-relaxed italic">
                        "{result.followUpQuestion}"
                      </span>
                      <ArrowRight className="w-4 h-4 mt-1 shrink-0 text-primary group-hover:translate-x-0.5 transition-transform" />
                    </button>
                    <p className="text-xs text-muted-foreground mt-2">
                      Tap the question to explore it with AI Therapy.
                    </p>

                  </ResultCard>

                  {/* Actions */}
                  <div className="flex justify-center gap-4 pt-4">
                    <Button variant="outline" onClick={resetRecording}>
                      Record New Vent
                    </Button>
                    <Button onClick={() => handleQuestionClick(result.followUpQuestion)}>
                      Continue in Chat
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Crisis Message */}
            <div className="mt-12 text-center text-sm text-muted-foreground">
              <p>
                If you're in crisis, please contact a mental health professional or crisis helpline.
              </p>
              <div className="mt-3 p-4 rounded-xl bg-muted/50 inline-flex items-center gap-3">
                <Phone className="w-4 h-4 text-primary" />
                <div className="text-left">
                  <p className="font-medium text-foreground">SADAG (South African Depression and Anxiety Group)</p>
                  <p className="text-primary font-semibold">0800 567 567 (24/7 Free)</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function ResultCard({
  icon,
  title,
  iconBg,
  iconColor,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  iconBg: string;
  iconColor: string;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-2xl bg-card border border-border/50 shadow-soft"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", iconBg)}>
          <span className={iconColor}>{icon}</span>
        </div>
        <h3 className="font-display text-lg font-semibold text-foreground">{title}</h3>
      </div>
      {children}
    </motion.div>
  );
}

// Add TypeScript declarations for Web Speech API
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}
