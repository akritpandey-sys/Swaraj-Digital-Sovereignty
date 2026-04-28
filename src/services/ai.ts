import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getJobRecommendations(userSkills: string[], jobs: any[]) {
  try {
    const prompt = `
      User Skills: ${userSkills.join(", ")}
      Available Jobs: ${JSON.stringify(jobs)}

      Based on the user's skills, recommend the top 3 most relevant jobs.
      Return the result as a JSON array of job IDs.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("AI Error", error);
    return [];
  }
}
