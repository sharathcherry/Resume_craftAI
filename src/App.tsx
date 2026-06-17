import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Toaster, toast } from "sonner";
import { 
  FileText, 
  Upload, 
  Sparkles, 
  Download, 
  Save, 
  History, 
  Plus,
  ArrowRight,
  ChevronLeft,
  Loader2,
  LogIn,
  LogOut,
  Trash2,
  ShieldCheck,
  Lock,
  CheckCircle2
} from "lucide-react";

// Google-like animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1, 
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 24 }
  }
};
import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import FileUpload from "@/components/FileUpload";
import ResumePreview from "@/components/ResumePreview";
import { extractTextFromPDF } from "@/lib/pdfUtils";
import { tailorResume } from "@/services/aiService";
import { ResumeData } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { signInWithGoogle, logout } from "@/lib/firebase";
import { saveResume, getUserResumes, deleteResume } from "@/services/dbService";

export default function App() {
  const { user } = useAuth();
  const [step, setStep] = useState<"landing" | "upload" | "builder" | "history">("landing");
  const [originalResumeText, setOriginalResumeText] = useState<string>("");
  const [jobDescription, setJobDescription] = useState<string>("");
  const [tailoredResume, setTailoredResume] = useState<ResumeData | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [savedResumes, setSavedResumes] = useState<ResumeData[]>([]);

  useEffect(() => {
    if (user && step === "history") {
      loadHistory();
    }
  }, [user, step]);

  const loadHistory = async () => {
    if (!user) return;
    try {
      const resumes = await getUserResumes(user.uid);
      setSavedResumes(resumes || []);
    } catch (error) {
      toast.error("Failed to load history");
    }
  };

  const handleFileUpload = async (file: File) => {
    try {
      toast.loading("Extracting text from PDF...");
      const text = await extractTextFromPDF(file);
      setOriginalResumeText(text);
      setStep("upload");
      toast.success("Resume uploaded successfully!");
    } catch (error) {
      console.error(error);
      toast.error("Failed to extract text from PDF.");
    } finally {
      toast.dismiss();
    }
  };

  const handleTailor = async () => {
    if (!jobDescription.trim()) {
      toast.error("Please paste the job description.");
      return;
    }

    setIsProcessing(true);
    const loadingToast = toast.loading("AI is tailoring your resume...");
    try {
      const result = await tailorResume({
        resumeText: originalResumeText,
        jobDescription: jobDescription,
      });
      setTailoredResume(result);
      setStep("builder");
      toast.success("Resume tailored successfully!");
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Failed to tailor resume.");
    } finally {
      setIsProcessing(false);
      toast.dismiss(loadingToast);
    }
  };

  const handleSave = async () => {
    if (!user || !tailoredResume) {
      toast.error("Please sign in to save resumes.");
      return;
    }
    try {
      toast.loading("Saving to cloud...");
      await saveResume(user.uid, tailoredResume);
      toast.success("Resume saved successfully!");
    } catch (error) {
      toast.error("Failed to save resume.");
    } finally {
      toast.dismiss();
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this resume?")) {
      return;
    }
    try {
      await deleteResume(id);
      loadHistory();
      toast.success("Resume deleted");
    } catch (error) {
      toast.error("Delete failed");
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-indigo-100 dark:selection:bg-indigo-900/50 selection:text-indigo-900 dark:selection:text-indigo-200 flex flex-col">
      <Toaster position="top-center" richColors />
      
      {/* Navigation */}
      <nav className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setStep("landing")}>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
              <Sparkles size={20} />
            </div>
            <span className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-muted-foreground">ResumeCraft AI</span>
          </div>
          <div className="flex items-center gap-3">
            <ModeToggle />
            {user ? (
              <>
                <Button variant="ghost" size="sm" onClick={() => setStep("history")} className={step === "history" ? "bg-muted" : ""}>
                  <History size={18} className="mr-2 text-muted-foreground" />
                  History
                </Button>
                <div className="h-6 w-[1px] bg-border mx-1"></div>
                <div className="flex items-center gap-2 pr-2">
                  <img src={user.photoURL || ""} alt={user.displayName || ""} className="w-8 h-8 rounded-full border border-border" />
                  <span className="text-sm font-medium hidden sm:inline-block max-w-[100px] truncate">{user.displayName}</span>
                </div>
                <Button variant="outline" size="icon" onClick={logout} className="rounded-full h-8 w-8" aria-label="Sign out">
                  <LogOut size={14} aria-hidden="true" />
                </Button>
              </>
            ) : (
              <Button variant="outline" size="sm" onClick={signInWithGoogle}>
                <LogIn size={18} className="mr-2" />
                Sign In
              </Button>
            )}
            {step !== "landing" && (
              <Button variant="ghost" size="sm" onClick={() => setStep("landing")}>
                <Plus size={18} className="mr-1" />
                New
              </Button>
            )}
          </div>
        </div>
      </nav>

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <AnimatePresence mode="wait">
          {step === "landing" && (
            <motion.div
              key="landing"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0, y: -20 }}
              className="relative flex flex-col items-center justify-center py-20 text-center"
            >
              <div className="absolute top-0 -z-10 h-full w-full bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)]"></div>
              
              <motion.div 
                variants={itemVariants}
                className="inline-flex items-center rounded-full border border-indigo-200 dark:border-indigo-900 bg-indigo-50/50 dark:bg-indigo-900/20 px-4 py-1.5 text-sm font-semibold text-indigo-700 dark:text-indigo-300 mb-8 shadow-sm backdrop-blur-sm"
              >
                <Sparkles size={14} className="mr-2 text-indigo-500" />
                Tailored for every vacancy. Perfected by AI.
              </motion.div>
              
              <motion.h1 variants={itemVariants} className="max-w-4xl text-5xl font-extrabold tracking-tight text-foreground sm:text-7xl leading-[1.1]">
                Land your dream job with <span className="text-indigo-600 dark:text-indigo-400 relative inline-block">
                  AI-tailored
                  <svg className="absolute -bottom-2 left-0 w-full h-2 text-indigo-200 dark:text-indigo-900" viewBox="0 0 100 10" preserveAspectRatio="none">
                    <path d="M0 5 Q 25 0, 50 5 T 100 5" fill="none" stroke="currentColor" strokeWidth="4" />
                  </svg>
                </span> resumes.
              </motion.h1>
              
              <motion.p variants={itemVariants} className="mt-8 max-w-2xl text-lg text-muted-foreground sm:text-xl leading-relaxed">
                Stop sending generic resumes. Upload your PDF, paste the job description, and let our advanced AI rewrite your experience to highlight exactly what recruiters need.
              </motion.p>
              
              <motion.div variants={itemVariants} className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto">
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button size="lg" className="h-14 px-10 bg-indigo-600 hover:bg-indigo-700 text-lg shadow-xl shadow-indigo-200/50 dark:shadow-none rounded-2xl w-full sm:w-auto transition-colors text-white" onClick={() => setStep("upload")}>
                    Start Building Now
                    <ArrowRight size={20} className="ml-2" />
                  </Button>
                </motion.div>
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button size="lg" variant="outline" className="h-14 px-10 text-lg bg-background rounded-2xl border-border hover:bg-muted w-full sm:w-auto shadow-sm">
                    How it Works
                  </Button>
                </motion.div>
              </motion.div>

              <motion.div variants={itemVariants} className="mt-10 flex flex-wrap items-center justify-center gap-6 text-sm font-medium text-muted-foreground">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={18} className="text-emerald-500" />
                  <span>Secure & Private</span>
                </div>
                <div className="flex items-center gap-2">
                  <Lock size={18} className="text-emerald-500" />
                  <span>No data stored without permission</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={18} className="text-emerald-500" />
                  <span>ATS-Friendly Export</span>
                </div>
              </motion.div>

              {/* Bento Grid Preview */}
              <motion.div variants={itemVariants} className="mt-24 grid grid-cols-1 md:grid-cols-12 gap-6 w-full max-w-6xl">
                 <div className="md:col-span-8 h-[400px] border border-border rounded-3xl bg-card shadow-2xl shadow-black/5 dark:shadow-none relative group p-8 transition-all hover:border-indigo-200 dark:hover:border-indigo-800 overflow-hidden">
                    <div className="absolute top-4 left-4 flex gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-muted"></div>
                        <div className="w-2.5 h-2.5 rounded-full bg-muted"></div>
                        <div className="w-2.5 h-2.5 rounded-full bg-muted"></div>
                    </div>
                    <div className="flex gap-8 h-full pt-6">
                        <div className="flex-1 space-y-6">
                           <div className="space-y-2">
                             <div className="h-5 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg w-1/3"></div>
                             <div className="h-4 bg-muted rounded-lg w-full"></div>
                             <div className="h-4 bg-muted rounded-lg w-5/6"></div>
                           </div>
                           <div className="space-y-3 pt-4 border-t border-border">
                             <div className="flex items-center gap-3">
                               <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold">JD</div>
                               <div className="h-4 bg-indigo-50 dark:bg-indigo-900/30 rounded w-1/2"></div>
                             </div>
                             <div className="pl-11 space-y-2">
                               <div className="h-3 bg-muted rounded w-full"></div>
                               <div className="h-3 bg-muted rounded w-4/5"></div>
                             </div>
                           </div>
                        </div>
                        <div className="w-1/3 flex flex-col items-center justify-center border-l border-border pl-8 relative">
                           <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent z-10 pointer-events-none"></div>
                           <motion.div 
                            animate={{ y: [0, -12, 0] }} 
                            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                            className="bg-indigo-600 text-white p-7 rounded-[2rem] shadow-2xl shadow-indigo-200 dark:shadow-none ring-4 ring-background relative z-0"
                           >
                              <Sparkles size={48} />
                           </motion.div>
                           <div className="mt-8 space-y-2 w-full relative z-0">
                              <div className="h-2 bg-indigo-200 dark:bg-indigo-900 rounded-full w-full"></div>
                              <div className="h-2 bg-indigo-100 dark:bg-indigo-900/50 rounded-full w-3/4 mx-auto"></div>
                           </div>
                        </div>
                    </div>
                 </div>
                 <div className="md:col-span-4 grid grid-rows-2 gap-6">
                    <Card className="rounded-3xl border-border shadow-xl shadow-black/5 dark:shadow-none overflow-hidden group hover:border-indigo-200 dark:hover:border-indigo-800 transition-colors bg-card">
                       <CardContent className="p-8 flex flex-col justify-center h-full">
                          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-6 font-bold">10x</div>
                          <h3 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-br from-foreground to-muted-foreground">Faster Matching</h3>
                          <p className="mt-2 text-muted-foreground text-sm leading-relaxed">Instant semantic alignment between your profile and any JD.</p>
                       </CardContent>
                    </Card>
                    <Card className="rounded-3xl border-border shadow-xl shadow-black/5 dark:shadow-none overflow-hidden group hover:border-indigo-200 dark:hover:border-indigo-800 transition-colors bg-card">
                       <CardContent className="p-8 flex flex-col justify-center h-full">
                          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-6">
                             <FileText size={24} />
                          </div>
                          <h3 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-br from-foreground to-muted-foreground">Export Ready</h3>
                          <p className="mt-2 text-muted-foreground text-sm leading-relaxed">Download professional PDFs formatted for ATS systems.</p>
                       </CardContent>
                    </Card>
                 </div>
              </motion.div>
            </motion.div>
          )}

          {step === "upload" && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="max-w-2xl mx-auto py-12"
            >
              {!originalResumeText ? (
                <div className="space-y-8">
                  <div className="text-center">
                    <h2 className="text-4xl font-extrabold tracking-tight">Step 1: Upload Baseline</h2>
                    <p className="mt-3 text-muted-foreground text-lg">We'll use your current resume as the foundation.</p>
                  </div>
                  <FileUpload onUpload={handleFileUpload} />
                </div>
              ) : (
                <div className="space-y-8">
                   <div className="text-center">
                    <h2 className="text-4xl font-extrabold tracking-tight">Step 2: Target Role</h2>
                    <p className="mt-3 text-muted-foreground text-lg">Paste the full job description you are applying for.</p>
                  </div>
                  <Card className="border-border shadow-2xl rounded-3xl overflow-hidden bg-card">
                    <CardContent className="p-8 space-y-6">
                      <div className="relative">
                        <Textarea 
                          placeholder="Paste Job Description..."
                          className="min-h-[350px] text-base border-border focus:ring-indigo-500 focus:border-indigo-500 rounded-xl resize-none p-4 bg-background"
                          value={jobDescription}
                          onChange={(e) => setJobDescription(e.target.value)}
                        />
                      </div>
                      <Button 
                        className="w-full h-14 text-xl font-bold bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-100 rounded-xl transition-all active:scale-95" 
                        onClick={handleTailor}
                        disabled={isProcessing}
                      >
                        {isProcessing ? (
                          <>
                            <Loader2 className="mr-3 animate-spin" size={24} />
                            Groq AI Tailoring...
                          </>
                        ) : (
                          <>
                            Generate Tailored Resume
                            <Sparkles className="ml-3" size={20} />
                          </>
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                  <div className="flex justify-center gap-4">
                    <Button variant="ghost" onClick={() => setOriginalResumeText("")} className="text-muted-foreground hover:text-indigo-600 dark:hover:text-indigo-400">
                      Change Resume
                    </Button>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {step === "builder" && tailoredResume && (
            <motion.div
              key="builder"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-4"
            >
              <ResumePreview 
                data={tailoredResume} 
                onUpdate={setTailoredResume} 
                onSave={handleSave}
              />
            </motion.div>
          )}

          {step === "history" && (
            <motion.div
              key="history"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-5xl mx-auto py-8"
            >
               <div className="flex items-center justify-between mb-10">
                  <div>
                    <h2 className="text-4xl font-extrabold tracking-tight">Your Resumes</h2>
                    <p className="mt-2 text-muted-foreground">Previously tailored versions for different roles.</p>
                  </div>
                  <Button onClick={() => setStep("upload")} className="bg-indigo-600 rounded-xl px-6">
                    <Plus size={20} className="mr-2" />
                    New Tailored Resume
                  </Button>
               </div>
               
               {savedResumes.length === 0 ? (
                 <Card className="border-dashed border-2 py-20 flex flex-col items-center justify-center text-muted-foreground rounded-3xl bg-transparent">
                    <History size={48} className="mb-4 opacity-20" />
                    <p>No history yet. Start tailoring to see your resumes here.</p>
                 </Card>
               ) : (
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {savedResumes.map((resume) => (
                      <Card key={resume.id} className="group hover:border-indigo-400 dark:hover:border-indigo-600 transition-all shadow-sm hover:shadow-md rounded-2xl overflow-hidden border-border flex flex-col h-full bg-card">
                        <CardContent className="p-6 flex-1">
                          <div className="flex justify-between items-start mb-4">
                             <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                                <FileText size={20} />
                             </div>
                             <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950" onClick={() => resume.id && handleDelete(resume.id)} aria-label={`Delete ${resume.personalInfo?.name || "Untitled Resume"}`}>
                                <Trash2 size={16} aria-hidden="true" />
                             </Button>
                          </div>
                          <h3 className="font-bold text-lg text-foreground mb-1">{resume.personalInfo?.name || "Untitled Resume"}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-2">{resume.summary}</p>
                          <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
                             <span className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">
                               {resume.createdAt?.toDate ? resume.createdAt.toDate().toLocaleDateString() : 'Just now'}
                             </span>
                             <Button 
                              variant="link" 
                              className="text-indigo-600 p-0 h-auto font-bold text-sm"
                              onClick={() => {
                                setTailoredResume(resume);
                                setStep("builder");
                              }}
                            >
                               View & Edit
                               <ArrowRight size={14} className="ml-1" />
                             </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                 </div>
               )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="border-t border-border py-12 bg-card/50">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <div className="flex justify-center gap-6 mb-8 text-muted-foreground">
             <a href="#" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Privacy Policy</a>
             <a href="#" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Terms of Service</a>
             <a href="#" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Contact</a>
          </div>
          <p className="text-muted-foreground text-sm">© 2024 ResumeCraft AI. Built with Figma precision and Groq Intelligence.</p>
        </div>
      </footer>
    </div>
  );
}
