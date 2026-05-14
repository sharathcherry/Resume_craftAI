import { TailorResumeRequest, ResumeData } from "../types";

export async function tailorResume(request: TailorResumeRequest): Promise<ResumeData> {
  const response = await fetch("/api/tailor-resume", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Failed to tailor resume");
  }

  return response.json();
}
