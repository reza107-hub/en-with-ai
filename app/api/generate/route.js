import {
  GoogleGenerativeAI,
  HarmCategory,
  HarmBlockThreshold,
} from "@google/generative-ai";

const MODEL_NAME = process.env.GEMINI_MODEL;

// This map now reads all instructions from your environment variables
const taskInstructions = {
  "enhanced-text":
    process.env.GEMINI_PROMPT_ENHANCED_TEXT,
  "check-grammar":
    process.env.GEMINI_PROMPT_CHECK_GRAMMAR,
  "en-to-bn":
    process.env.GEMINI_PROMPT_EN_TO_BN,
  "bn-to-en":
    process.env.GEMINI_PROMPT_BN_TO_EN,
  "banglish-to-bn":
    process.env.GEMINI_PROMPT_BANGLISH_TO_BN,
  "banglish-to-en":
    process.env.GEMINI_PROMPT_BANGLISH_TO_EN,
};

export async function POST(req) {
  const { prompt, task } = await req.json();

  const API_KEY = process.env.GOOGLE_API_KEY;
  const genAI = new GoogleGenerativeAI(API_KEY);
  const model = genAI.getGenerativeModel({ model: MODEL_NAME });

  // Get the specific instruction for the selected task
  // Fallback to 'check-grammar' if the task is missing or the env var is not set
  const systemInstruction =
    taskInstructions[task] || taskInstructions["enhanced-text"];

  // Check if the instruction was actually found
  if (!systemInstruction) {
    console.error(`Missing environment variable for task: ${task}`);
    return new Response(
      JSON.stringify({ error: "Server configuration error." }),
      { status: 500 }
    );
  }

  const generationConfig = {
    temperature: 0.7,
    topK: 1,
    topP: 1,
    maxOutputTokens: 2048,
  };

  const safetySettings = [
    {
      category: HarmCategory.HARM_CATEGORY_HARASSMENT,
      threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
    },
  ];

  try {
    const chat = model.startChat({
      generationConfig,
      safetySettings,
      history: [
        {
          role: "user",
          parts: [{ text: systemInstruction }],
        },
        {
          role: "model",
          parts: [
            {
              text: "Okay, I am ready. Send me the text and I will process it according to your instructions, returning only the final result.",
            },
          ],
        },
      ],
    });

    const result = await chat.sendMessage(prompt);
    const text = result.response.text();

    return new Response(JSON.stringify({ result: text }), { status: 200 });
  } catch (error) {
    console.error("Gemini API Error:", error);
    return new Response(JSON.stringify({ error: "Error processing request" }), {
      status: 500,
    });
  }
}