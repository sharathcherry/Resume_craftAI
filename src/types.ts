export interface PersonalInfo {
  name: string;
  email: string;
  phone: string;
  location: string;
  links: string[];
}

export interface Experience {
  company: string;
  role: string;
  period: string;
  bullets: string[];
}

export interface Education {
  school: string;
  degree: string;
  year: string;
}

export interface Project {
  name: string;
  description: string;
  bullets: string[];
}

export interface Analysis {
  score: number;
  rating: "Poor" | "Fair" | "Good" | "Excellent";
  matchDescription: string;
  keywords: {
    found: string[];
    missing: string[];
  };
}

export interface ResumeData {
  id?: string;
  personalInfo: PersonalInfo;
  summary: string;
  experience: Experience[];
  education: Education[];
  skills: string[];
  projects: Project[];
  analysis?: Analysis;
  createdAt?: any;
}

export interface TailorResumeRequest {
  resumeText: string;
  jobDescription: string;
}
