import { GoogleGenAI, Type } from "@google/genai";
import { Quiz } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const quizSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      question: {
        type: Type.STRING,
        description: 'The quiz question.'
      },
      options: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: 'An array of 4 possible answers.'
      },
      correctAnswer: {
        type: Type.STRING,
        description: 'The correct answer, which must be one of the options.'
      },
      explanation: {
        type: Type.STRING,
        description: 'A brief explanation for why the correct answer is right, helping the user learn.'
      }
    },
    required: ['question', 'options', 'correctAnswer', 'explanation']
  }
};


export async function generateQuiz(topic: string, numQuestions: number, difficulty: string): Promise<Quiz> {
  try {
    const prompt = `Generate a ${numQuestions}-question multiple-choice quiz on the topic of "${topic}". The difficulty level should be ${difficulty}. Ensure the questions are suitable for a general audience and cover a range of difficulties within the chosen level.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: quizSchema,
      },
    });

    const jsonText = response.text.trim();
    const quizData = JSON.parse(jsonText);
    
    // Basic validation
    if (!Array.isArray(quizData) || quizData.length === 0) {
      throw new Error("Invalid quiz format received from API.");
    }
    
    if (quizData.some(q => !q.question || q.options.length !== 4 || !q.correctAnswer || !q.explanation || !q.options.includes(q.correctAnswer))) {
      throw new Error("Received malformed quiz data. Please try again.");
    }

    return quizData as Quiz;

  } catch (error) {
    console.error("Error generating quiz:", error);
    if (error instanceof Error && error.message.includes('SAFETY')) {
        return Promise.reject(new Error(`Could not generate a quiz for "${topic}" due to safety policies. Please try a different topic.`));
    }
    throw new Error("Failed to generate the quiz. The topic might be too specific or the API is currently unavailable. Please try again.");
  }
}