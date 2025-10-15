// Based on blueprint: javascript_openai_ai_integrations
import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
// This is using Replit's AI Integrations service, which provides OpenAI-compatible API access without requiring your own OpenAI API key.
const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY
});

export interface CaptionResult {
  caption: string;
  confidence: number;
}

export async function generateCaption(imageUrl: string): Promise<CaptionResult> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: "You are an expert image captioning system. Generate concise, literal descriptions of images for machine learning datasets. Focus on observable facts, avoid subjective interpretations. Output only the caption text, no explanation."
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Generate a detailed caption for this image suitable for training a vision model."
            },
            {
              type: "image_url",
              image_url: {
                url: imageUrl
              }
            }
          ]
        }
      ],
      max_completion_tokens: 200,
    });

    const caption = response.choices[0]?.message?.content?.trim() || "";
    
    // Assign confidence based on response quality (simple heuristic)
    const confidence = caption.length > 10 ? 0.85 : 0.5;

    return { caption, confidence };
  } catch (error) {
    console.error("Error generating caption:", error);
    throw new Error("Failed to generate AI caption");
  }
}

export async function extractTextFromDocument(documentContent: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a text extraction system. Extract and clean text from documents, preserving structure and removing noise."
        },
        {
          role: "user",
          content: `Extract clean text from this document content:\n\n${documentContent.substring(0, 4000)}`
        }
      ],
      max_completion_tokens: 2000,
    });

    return response.choices[0]?.message?.content?.trim() || "";
  } catch (error) {
    console.error("Error extracting text:", error);
    throw new Error("Failed to extract text from document");
  }
}
