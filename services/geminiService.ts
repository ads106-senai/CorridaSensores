import { GoogleGenAI, Type } from "@google/genai";
import { Question } from "../types";

// Fix: Remove apiKey parameter and use process.env.API_KEY directly
export const generateQuestions = async (): Promise<Question[]> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key is missing");

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    Gere uma lista de 15 perguntas educacionais em Português sobre o funcionamento e aplicações de sensores eletromecânicos, indutivos, capacitivos, magnéticos, ultrassônicos e fotoelétricos.
    
    Para cada pergunta:
    1. O texto da pergunta deve ser claro.
    2. Forneça 4 alternativas: 1 correta, 2 incorretas mas plausíveis, e 1 alternativa "estranha" ou engraçada.
    3. Forneça uma explicação curta (máximo 2 frases) sobre por que a resposta correta é a correta.
    
    A saída deve ser um JSON estrito.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              text: { type: Type.STRING },
              explanation: { type: Type.STRING },
              alternatives: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    text: { type: Type.STRING },
                    isCorrect: { type: Type.BOOLEAN },
                  },
                  required: ["id", "text", "isCorrect"]
                }
              }
            },
            required: ["id", "text", "explanation", "alternatives"]
          }
        }
      }
    });

    if (response.text) {
      const data = JSON.parse(response.text);
      // Ensure IDs are unique strings just in case
      return data.map((q: any, index: number) => ({
        ...q,
        id: `gen_q_${index}_${Date.now()}`,
        alternatives: q.alternatives.map((a: any, ai: number) => ({...a, id: `alt_${ai}`}))
      }));
    }
    throw new Error("No response text from Gemini");
  } catch (error) {
    console.error("Gemini Error:", error);
    throw error;
  }
};