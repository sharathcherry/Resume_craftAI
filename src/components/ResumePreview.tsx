import { useState, useRef } from "react";
import { Download, Save, Send, Plus, Trash2, Edit2, Check, Printer, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ResumeData, Analysis } from "@/types";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import { toast } from "sonner";
import { motion } from "motion/react";

interface ResumePreviewProps {
  data: ResumeData;
  onUpdate: (data: ResumeData) => void;
  onSave: () => void;
}

function MatchScore({ analysis }: { analysis: Analysis }) {
  const scorePercentage = analysis.score * 10;
  
  return (
    <Card className="rounded-2xl border-slate-200 shadow-xl overflow-hidden bg-slate-900 text-white">
      <CardContent className="p-8">
        <div className="flex flex-col items-center">
          <div className="relative w-32 h-32 mb-6">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="58"
                stroke="currentColor"
                strokeWidth="10"
                fill="transparent"
                className="text-slate-800"
              />
              <motion.circle
                cx="64"
                cy="64"
                r="58"
                stroke="currentColor"
                strokeWidth="10"
                strokeDasharray="364.4"
                initial={{ strokeDashoffset: 364.4 }}
                animate={{ strokeDashoffset: 364.4 - (364.4 * scorePercentage) / 100 }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                fill="transparent"
                strokeLinecap="round"
                className="text-indigo-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-black">{analysis.score}</span>
              <span className="text-[10px] uppercase font-bold tracking-widest opacity-60">Score</span>
            </div>
          </div>
          
          <div className="text-center">
            <div className={`inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-4 border ${
              analysis.rating === 'Excellent' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
              analysis.rating === 'Good' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' :
              'bg-amber-500/10 text-amber-400 border-amber-500/20'
            }`}>
              {analysis.rating} Correlation
            </div>
            <p className="text-sm text-slate-400 leading-relaxed px-2">
              {analysis.matchDescription}
            </p>
          </div>
          
          <div className="mt-8 w-full space-y-6">
            <div>
              <p className="text-[10px] uppercase font-black tracking-[0.2em] text-slate-500 mb-3 flex items-center">
                <span className="w-1 h-1 bg-indigo-500 rounded-full mr-2"></span>
                Matched Keywords
              </p>
              <div className="flex flex-wrap gap-2">
                {analysis.keywords?.found?.map((kw: string, i: number) => (
                  <span key={i} className="text-[10px] font-bold px-2.5 py-1 bg-white/5 text-slate-300 rounded-lg border border-white/10">{kw}</span>
                ))}
              </div>
            </div>
            {analysis.keywords?.missing?.length > 0 && (
              <div>
                <p className="text-[10px] uppercase font-black tracking-[0.2em] text-slate-500 mb-3 flex items-center">
                   <span className="w-1 h-1 bg-slate-700 rounded-full mr-2"></span>
                   Target Keywords
                </p>
                <div className="flex flex-wrap gap-2">
                  {analysis.keywords?.missing?.map((kw: string, i: number) => (
                    <span key={i} className="text-[10px] font-bold px-2.5 py-1 bg-white/5 text-slate-500 rounded-lg border border-white/5">{kw}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function ResumePreview({ data, onUpdate, onSave }: ResumePreviewProps) {
  const resumeRef = useRef<HTMLDivElement>(null);
  const [isEditing, setIsEditing] = useState(false);

  const downloadPDF = async () => {
    toast.info("Please select 'Save as PDF' as the destination in the print dialog. This ensures your resume has selectable text for ATS systems.");
    setTimeout(() => {
      window.print();
    }, 500);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleGenerateGenericPDF = () => {
    const doc = new jsPDF();
    let y = 20;
    const margin = 20;
    const pageWidth = doc.internal.pageSize.width;
    const maxWidth = pageWidth - 2 * margin;

    const checkPageBreak = (spaceNeeded: number) => {
      if (y + spaceNeeded > 280) {
        doc.addPage();
        y = 20;
      }
    };

    const addText = (text: string, fontSize: number, isBold: boolean, textColor: number[] = [0, 0, 0], xPos: number = margin, align: "left" | "center" | "right" = "left", bulletIndent: boolean = false) => {
      if (!text) return;
      doc.setFont("helvetica", isBold ? "bold" : "normal");
      doc.setFontSize(fontSize);
      doc.setTextColor(textColor[0], textColor[1], textColor[2]);
      
      const textX = align === "center" ? pageWidth / 2 : align === "right" ? pageWidth - margin : xPos;
      
      if (align === "left" && !bulletIndent) {
         const lines = doc.splitTextToSize(text, maxWidth - (xPos - margin));
         for (const line of lines) {
           checkPageBreak(fontSize * 0.4 + 2);
           doc.text(line, textX, y);
           y += fontSize * 0.4 + 1.5; 
         }
      } else if (align === "left" && bulletIndent) {
         const lines = doc.splitTextToSize(text, maxWidth - 5 - (xPos - margin));
         for (let i = 0; i < lines.length; i++) {
           checkPageBreak(fontSize * 0.4 + 2);
           if (i === 0) {
             doc.text("\u2022", xPos, y);
             doc.text(lines[i], xPos + 5, y);
           } else {
             doc.text(lines[i], xPos + 5, y);
           }
           y += fontSize * 0.4 + 1.5;
         }
      } else {
         checkPageBreak(fontSize * 0.4 + 2);
         doc.text(text, textX, y, { align });
         y += fontSize * 0.4 + 1.5;
      }
    };

    const addHeader = (title: string) => {
      checkPageBreak(15);
      y += 4;
      addText(title.toUpperCase(), 11, true, [30, 41, 59]); 
      y += 1;
      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.5);
      doc.line(margin, y - 1, pageWidth - margin, y - 1);
      y += 4;
    };

    if (data.personalInfo?.name) {
      addText(data.personalInfo.name.toUpperCase(), 18, true, [15, 23, 42], margin, "center");
      y += 2;
    }
    
    const contactLinks = [data.personalInfo?.email, data.personalInfo?.phone, data.personalInfo?.location];
    if (data.personalInfo?.links && data.personalInfo.links.length > 0) {
       contactLinks.push(...data.personalInfo.links);
    }
    const contact = contactLinks.filter(Boolean).join("  |  ");
    if (contact) {
      addText(contact, 9, false, [100, 100, 100], margin, "center");
      y += 6;
    }

    if (data.summary) {
      addHeader("Profile");
      addText(data.summary, 10, false, [50, 50, 50]);
    }

    if (data.experience && data.experience.length > 0) {
      addHeader("Experience");
      data.experience.forEach(exp => {
        checkPageBreak(10);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10.5);
        doc.setTextColor(15, 23, 42);
        
        const roleText = `${exp.role || ""}${exp.company ? ` at ${exp.company}` : ""}`;
        doc.text(roleText, margin, y);
        
        if (exp.period) {
          doc.setFont("helvetica", "normal");
          doc.setTextColor(100, 100, 100);
          doc.text(exp.period, pageWidth - margin, y, { align: "right" });
        }
        y += 5;
        
        exp.bullets?.forEach(bullet => {
          if (bullet) {
             addText(bullet, 9.5, false, [60, 60, 60], margin + 2, "left", true);
          }
        });
        y += 3;
      });
    }

    if (data.skills && data.skills.length > 0) {
      addHeader("Skills");
      addText(data.skills.join(" \u2022 "), 10, false, [50, 50, 50]);
    }

    if (data.projects && data.projects.length > 0) {
      addHeader("Projects");
      data.projects.forEach(proj => {
        checkPageBreak(10);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10.5);
        doc.setTextColor(15, 23, 42);
        doc.text(proj.name || "", margin, y);
        y += 5;
        
        if (proj.description) {
           addText(proj.description, 9.5, false, [100, 100, 100]);
        }
        
        proj.bullets?.forEach(bullet => {
          if (bullet) addText(bullet, 9.5, false, [60, 60, 60], margin + 2, "left", true);
        });
        y += 3;
      });
    }

    if (data.education && data.education.length > 0) {
      addHeader("Education");
      data.education.forEach(edu => {
        checkPageBreak(10);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10.5);
        doc.setTextColor(15, 23, 42);
        doc.text(edu.degree || "", margin, y);
        
        if (edu.year) {
          doc.setFont("helvetica", "normal");
          doc.setTextColor(100, 100, 100);
          doc.text(edu.year, pageWidth - margin, y, { align: "right" });
        }
        y += 5;
        
        if (edu.school) {
          addText(edu.school, 10, false, [80, 80, 80]);
        }
        y += 2;
      });
    }

    doc.save(`${data.personalInfo?.name?.replace(/\s+/g, '_') || 'Resume'}_Generated.pdf`);
    toast.success("Generated PDF downloaded!");
  };

  const handlePersonalInfoChange = (field: string, value: string) => {
    onUpdate({
      ...data,
      personalInfo: { ...data.personalInfo, [field]: value }
    });
  };

  const handleSkillToggle = (skill: string) => {
    const currentSkills = data.skills || [];
    const lowerSkill = skill.toLowerCase();
    
    // Check if the skill already exists (case-insensitive)
    const exists = currentSkills.some(s => s.toLowerCase() === lowerSkill);
    
    let newSkills;
    if (exists) {
      newSkills = currentSkills.filter(s => s.toLowerCase() !== lowerSkill);
    } else {
      newSkills = [...currentSkills, skill];
    }
    
    onUpdate({
      ...data,
      skills: newSkills
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start print:block print:w-full print:m-0 print:p-0 print:bg-white">
      {/* Controls */}
      <div className="lg:col-span-4 space-y-6 print:hidden">
        <div className="sticky top-24 space-y-6">
          <Card className="border-indigo-100 dark:border-indigo-900/50 bg-card shadow-xl shadow-indigo-50 dark:shadow-none rounded-2xl overflow-hidden">
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold flex items-center text-foreground">
                  <Edit2 size={20} className="mr-2 text-indigo-600 dark:text-indigo-400" />
                  Editor
                </h2>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setIsEditing(!isEditing)}
                  className={isEditing ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400" : "text-muted-foreground"}
                  aria-label={isEditing ? "Done editing" : "Edit resume"}
                >
                   {isEditing ? <Check size={18} aria-hidden="true" /> : <Edit2 size={18} aria-hidden="true" />}
                </Button>
              </div>
              
              <div className="space-y-4">
                <Button 
                  className="w-full bg-indigo-600 hover:bg-indigo-700 h-14 text-lg font-bold rounded-xl shadow-lg shadow-indigo-100"
                  onClick={downloadPDF}
                >
                  <Download size={20} className="mr-2" />
                  Download PDF
                </Button>
                
                <div className="grid grid-cols-2 gap-4">
                  <Button 
                    variant="outline" 
                    className="h-12 border-border text-foreground hover:bg-muted font-semibold rounded-xl"
                    onClick={onSave}
                  >
                    <Save size={18} className="mr-2" />
                    Save
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-12 border-border text-foreground hover:bg-muted font-semibold rounded-xl"
                    onClick={handlePrint}
                  >
                    <Printer size={18} className="mr-2" />
                    Print
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-indigo-100 dark:border-indigo-900/50 bg-indigo-50/50 dark:bg-indigo-900/10 shadow-sm rounded-2xl overflow-hidden text-sm">
            <CardContent className="p-6">
              <p className="text-foreground font-bold mb-2">Want to keep your original layout?</p>
              <p className="text-muted-foreground mb-4">We extract and rewrite the text to match the job, but we can't edit your original PDF file directly in the browser.</p>
              <div className="flex flex-col gap-2">
                <Button 
                  variant="outline" 
                  className="w-full bg-background border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/50"
                  onClick={() => {
                    const text = `
  ${data.personalInfo.name}
  ${data.personalInfo.email} | ${data.personalInfo.phone || ''} | ${data.personalInfo.location || ''}

  SUMMARY
  ${data.summary}

  EXPERIENCE
  ${data.experience?.map(e => `${e.role} at ${e.company} (${e.period})\n${e.bullets?.map(b => `- ${b}`).join('\n')}`).join('\n\n')}

  SKILLS
  ${data.skills?.join(', ')}

  PROJECTS
  ${data.projects?.map(p => `${p.name}: ${p.description}\n${p.bullets?.map(b => `- ${b}`).join('\n')}`).join('\n\n')}

  EDUCATION
  ${data.education?.map(e => `${e.degree} at ${e.school} (${e.year})`).join('\n')}
                    `.trim();
                    navigator.clipboard.writeText(text);
                    toast.success("Copied to clipboard!");
                  }}
                >
                  Copy Rewritten Text
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full bg-background border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/50"
                  onClick={handleGenerateGenericPDF}
                >
                  Download Basic PDF
                </Button>
              </div>
            </CardContent>
          </Card>

          {isEditing && (
             <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
             >
               <Card className="rounded-2xl border-border shadow-lg bg-card">
                <CardContent className="p-6 space-y-4">
                    <h3 className="font-bold border-b border-border pb-2 text-sm uppercase tracking-widest text-muted-foreground">Quick Contact Info</h3>
                    <div className="space-y-4">
                       <div className="space-y-1.5">
                          <label className="text-xs font-bold text-muted-foreground uppercase">Full Name</label>
                          <Input 
                            value={data.personalInfo.name} 
                            onChange={(e) => handlePersonalInfoChange("name", e.target.value)} 
                            className="rounded-lg h-10 border-border bg-background text-foreground"
                          />
                       </div>
                       <div className="space-y-1.5">
                          <label className="text-xs font-bold text-muted-foreground uppercase">Email Address</label>
                          <Input 
                            value={data.personalInfo.email} 
                            onChange={(e) => handlePersonalInfoChange("email", e.target.value)}
                            className="rounded-lg h-10 border-border bg-background text-foreground"
                          />
                       </div>
                       <div className="space-y-1.5">
                          <label className="text-xs font-bold text-muted-foreground uppercase">Location</label>
                          <Input 
                            value={data.personalInfo.location} 
                            onChange={(e) => handlePersonalInfoChange("location", e.target.value)}
                            className="rounded-lg h-10 border-border bg-background text-foreground"
                          />
                       </div>
                    </div>
                </CardContent>
              </Card>
               <Card className="rounded-2xl border-border shadow-lg bg-card">
                 <CardContent className="p-6 space-y-4">
                     <h3 className="font-bold border-b border-border pb-2 text-sm uppercase tracking-widest text-muted-foreground flex justify-between items-center">
                       Manage Skills
                       <span className="text-[10px] bg-muted px-2 py-0.5 rounded-full">{data.skills?.length || 0} selected</span>
                     </h3>
                     
                     {data.analysis && data.analysis.keywords && (
                       <div className="space-y-4">
                          {data.analysis.keywords.missing && data.analysis.keywords.missing.length > 0 && (
                            <div>
                               <p className="text-xs font-bold text-amber-500 uppercase mb-2">Target Keywords (Missing)</p>
                               <div className="flex flex-wrap gap-2">
                                 {data.analysis.keywords.missing.map((kw: string, i: number) => {
                                   const isSelected = data.skills?.some(s => s.toLowerCase() === kw.toLowerCase());
                                   return (
                                     <button
                                       key={`missing-${i}`}
                                       onClick={() => handleSkillToggle(kw)}
                                       className={`text-[11px] font-bold px-2.5 py-1 rounded-md border transition-colors ${
                                         isSelected 
                                           ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/50' 
                                           : 'bg-background hover:bg-muted text-muted-foreground border-border'
                                       }`}
                                     >
                                       {isSelected ? <span aria-hidden="true">✓ </span> : <span aria-hidden="true">+ </span>}
                                       {kw}
                                       <span className="sr-only">
                                         {isSelected ? `Remove ${kw}` : `Add ${kw}`}
                                       </span>
                                     </button>
                                   );
                                 })}
                               </div>
                            </div>
                          )}
                          
                          {data.analysis.keywords.found && data.analysis.keywords.found.length > 0 && (
                            <div>
                               <p className="text-xs font-bold text-emerald-500 uppercase mb-2">Matched Keywords</p>
                               <div className="flex flex-wrap gap-2">
                                 {data.analysis.keywords.found.map((kw: string, i: number) => {
                                   const isSelected = data.skills?.some(s => s.toLowerCase() === kw.toLowerCase());
                                   return (
                                     <button
                                       key={`found-${i}`}
                                       onClick={() => handleSkillToggle(kw)}
                                       className={`text-[11px] font-bold px-2.5 py-1 rounded-md border transition-colors ${
                                         isSelected 
                                           ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/50' 
                                           : 'bg-background hover:bg-muted text-muted-foreground border-border'
                                       }`}
                                     >
                                       {isSelected ? <span aria-hidden="true">✓ </span> : <span aria-hidden="true">+ </span>}
                                       {kw}
                                       <span className="sr-only">
                                         {isSelected ? `Remove ${kw}` : `Add ${kw}`}
                                       </span>
                                     </button>
                                   );
                                 })}
                               </div>
                            </div>
                          )}
                       </div>
                     )}
                     
                     <div>
                        <p className="text-xs font-bold text-muted-foreground uppercase mb-2">All Current Skills</p>
                        <div className="flex flex-wrap gap-2">
                           {data.skills?.map((skill: string, i: number) => (
                             <button
                               key={`current-${i}`}
                               onClick={() => handleSkillToggle(skill)}
                               className="text-[11px] font-bold px-2.5 py-1 bg-indigo-500/20 text-indigo-400 border border-indigo-500/50 rounded-md transition-colors hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/50 group"
                             >
                                <span className="group-hover:hidden" aria-hidden="true">✓ {skill}</span>
                                <span className="hidden group-hover:inline" aria-hidden="true">× Remove</span>
                                <span className="sr-only">Remove {skill}</span>
                             </button>
                           ))}
                        </div>
                     </div>
                 </CardContent>
               </Card>
             </motion.div>
          )}

          {data.analysis && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <MatchScore analysis={data.analysis} />
            </motion.div>
          )}
        </div>
      </div>

      {/* Preview Sheet */}
      <div className="lg:col-span-8 flex justify-center pb-20 print:p-0">
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-[210mm] bg-white shadow-[0_0_50px_rgba(0,0,0,0.06)] p-[20mm] min-h-[297mm] rounded-sm print:shadow-none print:m-0"
          id="resume-content"
          ref={resumeRef}
        >
          {/* Header */}
          <div className="text-center border-b-2 border-slate-900 pb-8 mb-10 text-slate-900">
            <h1 className="text-5xl font-black uppercase tracking-tighter mb-4">{data.personalInfo.name}</h1>
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-bold uppercase tracking-wide">
              <span>{data.personalInfo.email}</span>
              <span className="text-slate-300">|</span>
              <span>{data.personalInfo.phone}</span>
              <span className="text-slate-300">|</span>
              <span>{data.personalInfo.location}</span>
            </div>
            {data.personalInfo.links && data.personalInfo.links.length > 0 && (
              <div className="flex justify-center flex-wrap gap-x-6 mt-4 text-xs font-black text-indigo-600 uppercase tracking-widest">
                {data.personalInfo.links?.map((link, i) => (
                  <span key={i}>{link}</span>
                ))}
              </div>
            )}
          </div>

          {/* Summary */}
          <section className="mb-10">
             <div className="flex items-center gap-4 mb-4">
               <h2 className="text-xl font-black uppercase tracking-[0.2em] text-slate-900">Profile</h2>
               <div className="flex-1 h-0.5 bg-gradient-to-r from-slate-200 to-transparent"></div>
             </div>
            <p className="text-[14px] leading-[1.6] text-slate-800 font-medium">
              {data.summary}
            </p>
          </section>

          {/* Experience */}
          <section className="mb-10">
             <div className="flex items-center gap-4 mb-6">
               <h2 className="text-xl font-black uppercase tracking-[0.2em] text-slate-900">Experience</h2>
               <div className="flex-1 h-0.5 bg-gradient-to-r from-slate-200 to-transparent"></div>
             </div>
            <div className="space-y-8">
              {data.experience?.map((exp, i) => (
                <div key={i}>
                  <div className="flex justify-between items-baseline mb-2">
                    <h3 className="font-black text-lg text-slate-900 uppercase tracking-tight">{exp.role}</h3>
                    <span className="text-sm font-black text-slate-400 bg-slate-50 px-2 py-0.5 rounded uppercase">{exp.period}</span>
                  </div>
                  <div className="text-sm font-black text-indigo-600 mb-4 uppercase tracking-wider">{exp.company}</div>
                  <ul className="space-y-3">
                    {exp.bullets?.map((bullet, j) => (
                      <li key={j} className="text-[13px] text-slate-700 leading-relaxed flex items-start">
                        <span className="mr-3 text-indigo-400 font-black mt-0.5">/</span>
                        {bullet}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

           {/* Skills */}
           <section className="mb-10">
             <div className="flex items-center gap-4 mb-6">
               <h2 className="text-xl font-black uppercase tracking-[0.2em] text-slate-900">Capabilities</h2>
               <div className="flex-1 h-0.5 bg-gradient-to-r from-slate-200 to-transparent"></div>
             </div>
            <div className="flex flex-wrap gap-2.5">
              {data.skills?.map((skill, i) => {
                const isTargetFound = data.analysis?.keywords?.found?.some((kw: string) => kw.toLowerCase() === skill.toLowerCase());
                
                return (
                  <div key={i} className={`flex items-center gap-3 text-[11px] font-black uppercase tracking-wider pl-3 pr-2 py-1.5 rounded shadow-sm border ${
                    isTargetFound 
                      ? "bg-indigo-50 border-indigo-200 text-indigo-900 print:bg-white print:border-slate-300 print:text-black" 
                      : "bg-slate-50 border-slate-200 text-slate-700 print:bg-white print:border-slate-200 print:text-black"
                  }`}>
                    <div className="flex items-center">
                      {isTargetFound && <Sparkles size={12} className="mr-1.5 text-indigo-500 print:hidden" />}
                      <span>{skill}</span>
                    </div>
                    
                    {data.analysis && (
                      <div className={`flex items-center gap-2 pl-2 border-l ${isTargetFound ? 'border-indigo-200 print:border-slate-300' : 'border-slate-200 print:border-slate-200'}`}>
                        <div className="w-10 h-1.5 bg-slate-200 rounded-full overflow-hidden flex print:hidden">
                          <div 
                            className={`h-full ${isTargetFound ? 'bg-indigo-500' : 'bg-slate-400'}`} 
                            style={{ width: isTargetFound ? '100%' : '45%' }}
                          />
                        </div>
                        <span className={`text-[10px] tabular-nums ${isTargetFound ? 'text-indigo-600 print:text-slate-500' : 'text-slate-500'}`}>
                          {isTargetFound ? '100%' : '45%'}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
              {(!data.skills || data.skills.length === 0) && <p className="text-sm text-slate-400">No skills listed</p>}
            </div>
            
            {data.analysis?.keywords?.found && data.analysis.keywords.found.length > 0 && (
               <div className="mt-4 flex items-center gap-2 text-[10px] uppercase font-bold text-slate-400 print:hidden">
                 <Sparkles size={12} className="text-emerald-500" />
                 <span>= highly relevant to job description</span>
               </div>
            )}
          </section>

          {/* Projects */}
          {data.projects && data.projects.length > 0 && (
            <section className="mb-10">
             <div className="flex items-center gap-4 mb-6">
               <h2 className="text-xl font-black uppercase tracking-[0.2em] text-slate-900">Select Projects</h2>
               <div className="flex-1 h-0.5 bg-gradient-to-r from-slate-200 to-transparent"></div>
             </div>
              <div className="space-y-6">
                {data.projects?.map((project, i) => (
                  <div key={i}>
                    <div className="flex justify-between items-baseline mb-1">
                      <h3 className="font-black text-base uppercase text-slate-900">{project.name}</h3>
                    </div>
                    <p className="text-[13px] font-bold text-slate-500 mb-3 italic">{project.description}</p>
                    <ul className="space-y-2">
                      {project.bullets?.map((bullet, j) => (
                        <li key={j} className="text-[13px] text-slate-700 leading-relaxed flex items-start">
                           <span className="mr-3 text-indigo-400 font-black mt-0.5">/</span>
                           {bullet}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Education */}
          <section className="mb-10">
             <div className="flex items-center gap-4 mb-6">
               <h2 className="text-xl font-black uppercase tracking-[0.2em] text-slate-900">Foundations</h2>
               <div className="flex-1 h-0.5 bg-gradient-to-r from-slate-200 to-transparent"></div>
             </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {data.education?.map((edu, i) => (
                <div key={i} className="flex justify-between items-start">
                  <div>
                    <h3 className="font-black text-sm uppercase text-slate-900">{edu.school}</h3>
                    <div className="text-[12px] font-bold text-slate-500 mt-1">{edu.degree}</div>
                  </div>
                  <span className="text-[11px] font-black text-slate-400 whitespace-nowrap">{edu.year}</span>
                </div>
              ))}
            </div>
          </section>
        </motion.div>
      </div>
    </div>
  );
}
