import { GoogleGenAI, Type, Modality } from "@google/genai";
import { QuizQuestion } from "../types";

// The API key must be obtained exclusively from the environment variable process.env.API_KEY.
// Assume this variable is pre-configured, valid, and accessible.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Common schema for quiz output to ensure consistent structure
const quizSchema = {
  type: Type.OBJECT,
  properties: {
    scenario: {
      type: Type.STRING,
      description: "The paragraph describing the situation or argument in Thai language.",
    },
    questionText: {
      type: Type.STRING,
      description: "The specific question asked to the user in Thai language.",
    },
    options: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A list of 4 possible answers in Thai language. One correct, three incorrect.",
    },
    correctAnswerIndex: {
      type: Type.INTEGER,
      description: "The zero-based index of the correct answer in the options array.",
    },
    explanation: {
      type: Type.STRING,
      description: "A detailed explanation in Thai of why the correct answer is right and others are wrong.",
    },
    fallacyType: {
      type: Type.STRING,
      description: "The name of the fallacy in Thai (e.g., 'การโจมตีตัวบุคคล', 'ตรรกะวิบัติแบบหุ่นฟาง').",
    },
    difficulty: {
      type: Type.STRING,
      description: "The estimated difficulty level: Easy, Medium, or Hard.",
    },
  },
  required: ["scenario", "questionText", "options", "correctAnswerIndex", "explanation", "difficulty"],
};

export const generateFallacyQuestion = async (): Promise<QuizQuestion> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate a logical fallacy identification scenario in Thai language (ภาษาไทย).
      Create a realistic, everyday dialogue, social media argument, or political debate in Thai context where one speaker commits a logical fallacy.
      The fallacies should include common ones like Ad Hominem (โจมตีตัวบุคคล), Straw Man (หุ่นฟาง), Slippery Slope (ทางลาดชัน), False Dilemma (ทางเลือกหลอก), Circular Reasoning (การให้เหตุผลวนเวียน), etc.
      Make it challenging but clear.
      Ensure all output text (scenario, options, explanation) is in Thai.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: quizSchema,
        systemInstruction: "You are an expert logic tutor dealing with Thai users. Your goal is to test users on identifying logical fallacies using Thai language context.",
        temperature: 0.8,
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response text received");
    }
    const data = JSON.parse(text);
    return data as QuizQuestion;
  } catch (error) {
    console.error("Error generating fallacy question:", error);
    throw error;
  }
};

export const generateInferenceQuestion = async (): Promise<QuizQuestion> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate a deductive or inductive reasoning puzzle in Thai language (ภาษาไทย).
      Provide a set of 2-3 premises (statements assumed to be true) in Thai.
      The user must choose the logically valid conclusion that follows from these premises.
      Avoid general knowledge; the conclusion must be derived *strictly* from the premises provided.
      Include 'None of the above' (ไม่มีข้อถูก) or 'Cannot be determined' (สรุปไม่ได้) as options only if logically appropriate.
      Ensure all output text is in Thai.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: quizSchema,
        systemInstruction: "You are an expert logic tutor designed to test users on deductive and inductive inference in Thai language.",
        temperature: 0.7,
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response text received");
    }
    const data = JSON.parse(text);
    return data as QuizQuestion;
  } catch (error) {
    console.error("Error generating inference question:", error);
    throw error;
  }
};

export const generateSpeechFromText = async (text: string): Promise<string | undefined> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            // Using 'Kore' or 'Puck' as they tend to have neutral/clear articulation
            prebuiltVoiceConfig: { voiceName: 'Puck' },
          },
        },
      },
    });

    // Returns base64 encoded string of raw PCM data
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  } catch (error) {
    console.error("Error generating speech:", error);
    throw error;
  }
};
