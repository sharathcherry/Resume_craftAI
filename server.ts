import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { Groq } from "groq-sdk";
import dotenv from "dotenv";

dotenv.config();

const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);
  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + 60000 });
    return false;
  }
  if (record.count >= 5) return true;
  record.count += 1;
  return false;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Groq API endpoint
  app.post("/api/tailor-resume", async (req, res) => {
    try {
      // Security: Rate limit to prevent API abuse
      const ip = req.ip || req.socket.remoteAddress || "unknown";
      if (isRateLimited(ip)) {
        return res.status(429).json({ error: "Too many requests" });
      }

      const { resumeText, jobDescription } = req.body;

      // Security: Input validation to prevent excessively large payloads
      if (typeof resumeText !== "string" || typeof jobDescription !== "string") {
        return res.status(400).json({ error: "Invalid input types" });
      }
      if (resumeText.length > 15000 || jobDescription.length > 15000) {
        return res.status(400).json({ error: "Input exceeds length limit" });
      }
      const apiKey = process.env.GROQ_API_KEY;

      if (!apiKey) {
        return res.status(400).json({ error: "GROQ_API_KEY is not configured in environment variables." });
      }

      const groq = new Groq({ apiKey });

      const prompt = `
        You are an expert resume writer and career coach.
        I will provide you with a candidate's current resume text and a job description.
        Your task is to tailor the resume to precisely match the job description.
        
        INSTRUCTIONS:
        1. Analyze the job description and meticulously extract ALL technical skills, tools, methodologies, and keywords (e.g., Apache Beam, GCP, DPO, KTO, Reinforcement Fine-Tuning).
        2. Rewrite or adjust the resume sections (Summary/Objective, Experience, Skills) to highlight the most relevant qualifications.
        3. Maintain the core facts of the candidate's history but frame them to show why they are the perfect fit for this specific role.
        4. Use a professional, impactful tone.
        5. Limit the "skills" array to ONLY the top 5 to 10 most relevant skills. Do not exceed 10 skills.
        6. In the "analysis.keywords" object:
           - "found": Target keywords that are implicitly or explicitly in the resume.
           - "missing": Target keywords that are explicitly in the job description but missing from the resume. Make sure no important keyword is left out!
        7. Return the result as a JSON object with the following structure:
        {
          "personalInfo": { "name": "...", "email": "...", "phone": "...", "location": "...", "links": ["..."] },
          "summary": "...",
          "experience": [ { "company": "...", "role": "...", "period": "...", "bullets": ["..."] } ],
          "education": [ { "school": "...", "degree": "...", "year": "..." } ],
          "skills": ["..."],
          "projects": [ { "name": "...", "description": "...", "bullets": ["..."] } ],
          "analysis": {
            "score": number (0-10),
            "rating": "Poor" | "Fair" | "Good" | "Excellent",
            "matchDescription": "...",
            "keywords": {
              "found": ["..."],
              "missing": ["..."]
            }
          }
        }
        
        CRITICAL: YOU MUST RETURN ONLY VALID JSON. Do not include any conversational text, pleasantries, or preamble. If the candidate data is missing, make up a placeholder John Doe resume. DO NOT explain yourself.
      `;

      const chatCompletion = await groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content: "You are an AI that strictly outputs JSON objects and never any conversational text. Always return valid JSON."
          },
          {
            role: "user",
            content: prompt + `\n\nRESUME TEXT:\n${resumeText || "No resume text found. Please generate a placeholder John Doe software engineer resume."}\n\nJOB DESCRIPTION:\n${jobDescription || "No job description found. Please generate placeholder content."}`,
          },
        ],
        model: "llama-3.3-70b-versatile",
        response_format: { type: "json_object" },
      });

      const tailoredContent = JSON.parse(chatCompletion.choices[0]?.message?.content || "{}");
      res.json(tailoredContent);
    } catch (error: any) {
      console.error("Groq API Error:", error);
      res.status(500).json({ error: error.message || "Failed to tailor resume" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
