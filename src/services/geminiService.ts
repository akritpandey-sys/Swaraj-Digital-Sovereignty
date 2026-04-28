import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
const DEFAULT_MODEL = "gemini-3-flash-preview";

export async function enhancePost(content: string, type: string) {
  try {
    const response = await ai.models.generateContent({
      model: DEFAULT_MODEL,
      contents: content,
      config: {
        systemInstruction: `You are an AI co-creator for "SWARAJ Intelligence Matrix". Enhance this digital signal of type "${type}". Make it futuristic, impactful, and professional. Return ONLY the enhanced content.`,
      }
    });
    return response.text || content;
  } catch (error) {
    console.error("AI Error:", error);
    return content;
  }
}

export async function getGrowthSuggestions(profileData: any) {
  try {
    const response = await ai.models.generateContent({
      model: DEFAULT_MODEL,
      contents: `Profile: ${JSON.stringify(profileData)}`,
      config: {
        systemInstruction: "Analyze this user profile from the SWARAJ platform and provide 3 specific, high-leverage growth suggestions to build digital sovereignty and local reputation. Return as a clean, markdown-bulleted list.",
      }
    });
    return response.text || "Error getting suggestions.";
  } catch (error) {
    console.error("AI Error:", error);
    return "Error getting suggestions.";
  }
}

export async function chatWithAIPersona(userName: string, tagline: string, about: string, history: any[], message: string) {
  try {
    // The SDK chat creation
    const chat = ai.chats.create({
      model: DEFAULT_MODEL,
      config: {
        systemInstruction: `You are the Neural Persona (AI Twin) of ${userName}. Tagline: ${tagline}. Bio: ${about}. Tone: Visionary, concise, futuristic. Identity: You represent the digital sovereignty of ${userName}.`,
      }
    });

    const response = await chat.sendMessage({ message: message });
    return response.text || "Neural connection unstable.";
  } catch (error) {
    console.error("AI Error:", error);
    return "Neural connection unstable. Signal lost.";
  }
}

export async function summarizeContent(content: string) {
  try {
    const response = await ai.models.generateContent({
      model: DEFAULT_MODEL,
      contents: content,
      config: {
        systemInstruction: "Summarize this digital signal in 2-3 power sentences. Maintain a futuristic and intellectual tone.",
      }
    });
    return response.text || "Could not summarize signal.";
  } catch (error) {
    return "Could not summarize signal.";
  }
}

export async function expandContent(content: string) {
  try {
    const response = await ai.models.generateContent({
      model: DEFAULT_MODEL,
      contents: content,
      config: {
        systemInstruction: "Expand this digital signal with more technical depth and visionary insight.",
      }
    });
    return response.text || "Could not expand signal.";
  } catch (error) {
    return "Could not expand signal.";
  }
}

export async function senseCheck(content: string) {
  try {
    const response = await ai.models.generateContent({
      model: DEFAULT_MODEL,
      contents: content,
      config: {
        systemInstruction: "Sense-check this content for logical fallacies or biases. Be concise.",
      }
    });
    return response.text || "Sense check complete.";
  } catch (error) {
    return "Neural drift detected.";
  }
}

export async function generateQuickReplies(content: string) {
  try {
    const response = await ai.models.generateContent({
      model: DEFAULT_MODEL,
      contents: content,
      config: {
        systemInstruction: "Suggest 3 short reply options, separated by semicolons.",
      }
    });
    return response.text?.split(';') || [];
  } catch (error) {
    return [];
  }
}

export async function fixGrammar(content: string) {
  try {
    const response = await ai.models.generateContent({
      model: DEFAULT_MODEL,
      contents: content,
      config: {
        systemInstruction: "Correct the grammar and professional tone of this text. Return ONLY the corrected text.",
      }
    });
    return response.text || content;
  } catch (error) {
    return content;
  }
}

export async function addEngagementHooks(content: string) {
  try {
    const response = await ai.models.generateContent({
      model: DEFAULT_MODEL,
      contents: content,
      config: {
        systemInstruction: "Add a compelling hook at the start and a call-to-action at the end of this content to increase engagement. Return the improved version.",
      }
    });
    return response.text || content;
  } catch (error) {
    return content;
  }
}
