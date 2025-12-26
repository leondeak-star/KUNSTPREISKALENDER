import { GoogleGenAI, Type } from "@google/genai";
import { Opportunity, OpportunityType, ScheduleStep, Language } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getLanguageName = (lang: Language) => {
  switch (lang) {
    case 'en': return 'Englisch';
    case 'fr': return 'Französisch';
    default: return 'Deutsch';
  }
};

export const getAiCuratedOpportunities = async (userProfile: string, language: Language = 'de'): Promise<Opportunity[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generiere 3 fiktive Kunstmöglichkeiten für Profil: "${userProfile}". Sprache: ${getLanguageName(language)}. Antworte JSON.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              organizer: { type: Type.STRING },
              deadline: { type: Type.STRING },
              type: { type: Type.STRING, enum: Object.values(OpportunityType) },
              prizeMoney: { type: Type.STRING },
              location: { type: Type.STRING },
              description: { type: Type.STRING },
              tags: { type: Type.ARRAY, items: { type: Type.STRING } },
              isPremium: { type: Type.BOOLEAN },
              url: { type: Type.STRING },
            },
            required: ["title", "organizer", "deadline", "type", "location", "description"],
          },
        },
      },
    });
    const data = JSON.parse(response.text || "[]");
    return data.map((item: any) => ({ ...item, isPremium: true, tags: item.tags || ['KI'], id: `ai-${Math.random().toString(36).substr(2, 9)}`, url: item.url || '#' }));
  } catch (error) { return []; }
};

export const generateApplicationSchedule = async (opportunity: Opportunity, language: Language = 'de'): Promise<ScheduleStep[]> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: `Erstelle Zeitplan für Bewerbung: ${opportunity.title}. Sprache: ${getLanguageName(language)}. Antworte JSON.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            phase: { type: Type.STRING },
                            timeframe: { type: Type.STRING },
                            tasks: { type: Type.ARRAY, items: { type: Type.STRING } },
                            tips: { type: Type.STRING }
                        },
                        required: ["phase", "timeframe", "tasks", "tips"]
                    }
                }
            }
        });
        return JSON.parse(response.text || "[]");
    } catch (error) { return []; }
}

export const findNewOpportunities = async (category: string): Promise<Opportunity[]> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: `Suche 5 echte ${category} für Künstler. Antworte JSON.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            title: { type: Type.STRING },
                            organizer: { type: Type.STRING },
                            deadline: { type: Type.STRING },
                            type: { type: Type.STRING, enum: Object.values(OpportunityType) },
                            prizeMoney: { type: Type.STRING },
                            location: { type: Type.STRING },
                            description: { type: Type.STRING },
                            tags: { type: Type.ARRAY, items: { type: Type.STRING } },
                            isPremium: { type: Type.BOOLEAN },
                            url: { type: Type.STRING },
                        },
                        required: ["title", "organizer", "deadline", "type", "description", "isPremium"]
                    }
                }
            }
        });
        const data = JSON.parse(response.text || "[]");
        return data.map((item: any) => ({ ...item, id: `ai-imp-${Date.now()}-${Math.random()}`, tags: item.tags || ['Neu'], url: item.url || '#' }));
    } catch (error) { return []; }
}