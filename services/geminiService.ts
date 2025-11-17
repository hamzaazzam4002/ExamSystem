
import { GoogleGenAI, Type } from "@google/genai";
import { Question, QuestionType } from "../types";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("Gemini API key not found. AI features will be disabled.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const questionSchema = {
  type: Type.OBJECT,
  properties: {
    text: {
      type: Type.STRING,
      description: "نص السؤال باللغة العربية."
    },
    subject: {
        type: Type.STRING,
        description: "موضوع السؤال (مثل: فيزياء، تاريخ، جغرافيا) باللغة العربية."
    },
    options: {
      type: Type.ARRAY,
      description: "مجموعة من الخيارات. يجب أن يكون هناك خيار واحد صحيح فقط.",
      items: {
        type: Type.OBJECT,
        properties: {
          text: {
            type: Type.STRING,
            description: "نص خيار الإجابة باللغة العربية."
          },
          isCorrect: {
            type: Type.BOOLEAN,
            description: "يكون صحيحاً إذا كان هذا هو الخيار الصحيح."
          },
          explanation: {
            type: Type.STRING,
            description: "شرح باللغة العربية لماذا هذا الخيار صحيح أو خاطئ. هذا الشرح تعليمي ويساعد الطالب على الفهم."
          }
        },
        required: ["text", "isCorrect", "explanation"]
      }
    }
  },
  required: ["text", "subject", "options"]
};

export const generateQuestionWithAI = async (topic: string, type: QuestionType): Promise<Partial<Question>> => {
  if (!API_KEY) {
    throw new Error("API Key for Gemini not configured.");
  }
  
  const questionTypePrompt = type === QuestionType.MultipleChoice 
    ? "يجب أن يحتوي على 4 خيارات، واحد منها فقط صحيح." 
    : "يجب أن يحتوي على خيارين فقط: 'صح' و 'خطأ'.";

  const prompt = `
    أنشئ سؤالاً تعليمياً باللغة العربية حول الموضوع التالي: "${topic}".
    نوع السؤال المطلوب هو: ${type === QuestionType.MultipleChoice ? 'اختيار من متعدد' : 'صح وخطأ'}.
    ${questionTypePrompt}
    يجب أن يكون السؤال واضحاً ومناسباً لطلاب المرحلة الثانوية.
    لكل خيار، قدم شرحاً موجزاً ومفيداً يوضح سبب كونه صحيحاً أو خاطئاً.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: questionSchema,
      },
    });

    const jsonString = response.text;
    const generatedData = JSON.parse(jsonString);

    const newQuestion: Partial<Question> = {
        text: generatedData.text,
        subject: generatedData.subject,
        type: type,
        options: generatedData.options.map((opt: any, index: number) => ({
            id: `new_opt_${Date.now()}_${index}`,
            ...opt
        }))
    };
    return newQuestion;

  } catch (error) {
    console.error("Error generating question with AI:", error);
    throw new Error("فشل في إنشاء السؤال باستخدام الذكاء الاصطناعي. يرجى المحاولة مرة أخرى.");
  }
};
