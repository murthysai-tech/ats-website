import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req: NextRequest) {
  try {
    const { resumeText, jobDescription } = await req.json();

    if (!resumeText || !jobDescription) {
      return NextResponse.json({ error: "Missing text data" }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Mock response for testing without API key
      return NextResponse.json({
        score: 72,
        passLikelihood: "Medium",
        matchedKeywords: ["React", "JavaScript", "HTML"],
        missingKeywords: ["Next.js", "GraphQL", "AWS"],
        issues: [
          "No measurable achievements in experience",
          "Weak action verbs"
        ],
        suggestions: [
          "Replace 'Worked on project' with 'Developed and deployed...'",
          "Add metrics to your experience bullet points."
        ],
        sections: {
          skills: "Good, but missing specific backend technologies mentioned in JD.",
          experience: "Formatting is okay, but lacks impact.",
          education: "Looks solid."
        }
      });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
      You are an expert ATS (Applicant Tracking System) Analyzer.
      Compare the following RESUME TEXT against the JOB DESCRIPTION.
      
      JOB DESCRIPTION:
      ${jobDescription}
      
      RESUME TEXT:
      ${resumeText}
      
      Analyze the resume and return a strict JSON object with EXACTLY the following structure. Do not include markdown formatting like \`\`\`json or \`\`\`.
      {
        "score": number (0-100 representing match percentage),
        "passLikelihood": string ("High", "Medium", "Low"),
        "matchedKeywords": array of strings,
        "missingKeywords": array of strings,
        "issues": array of strings (e.g. formatting, missing sections, weak verbs),
        "suggestions": array of strings (actionable advice to improve score),
        "sections": {
          "skills": string (feedback),
          "experience": string (feedback),
          "education": string (feedback)
        }
      }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Clean up potential markdown formatting from LLM response
    const jsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const data = JSON.parse(jsonString);

    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Error analyzing resume:", error);
    return NextResponse.json({ error: error.message || "Failed to analyze resume" }, { status: 500 });
  }
}
