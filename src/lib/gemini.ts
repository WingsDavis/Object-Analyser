import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface ObjectEstimate {
  name: string;
  estimatedWeight: string;
  estimatedDimensions: string;
  reasoning: string;
  confidence: 'High' | 'Medium' | 'Low';
  isFragile: boolean;
  packagingRecommendation: string;
}

export interface AnalysisResult {
  totalItems: number;
  totalWeight: string;
  totalWeightKg: number;
  recommendedTransport: 'Motorbike' | 'Tricycle' | 'Taxi' | 'Truck';
  transportReasoning: string;
  items: ObjectEstimate[];
}

export async function estimateWeights(base64Image: string, mimeType: string, useFallback = false): Promise<AnalysisResult> {
  const modelName = useFallback ? "gemini-3-flash-preview" : "gemini-3.1-pro-preview";
  
  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: [
        {
          inlineData: {
            data: base64Image,
            mimeType: mimeType,
          }
        },
        "Analyze this image carefully. Identify ALL distinct objects present. If there are multiple items (e.g., several different boxes, packages, or distinct items), list EACH one individually as a separate object. For each object, estimate its weight and physical dimensions (length, width, height, or diameter) based on its typical physical properties, size relative to other objects, and material context visible in the image. Determine if the object is fragile and recommend specific packaging. Also provide a summary of the total number of items, the estimated total weight (both as a string and numeric value in kg), and recommend the best mode of transport (Motorbike, Tricycle, Taxi, or Truck) for picking up all these items together, including your reasoning."
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            totalItems: {
              type: Type.INTEGER,
              description: "The total number of distinct items identified in the image."
            },
            totalWeight: {
              type: Type.STRING,
              description: "The estimated total weight of all items combined (e.g., '5.2 kg')."
            },
            totalWeightKg: {
              type: Type.NUMBER,
              description: "The exact numeric estimated weight of all items combined in kilograms (e.g., 5.2)."
            },
            recommendedTransport: {
              type: Type.STRING,
              description: "The recommended mode of transport for all items combined: 'Motorbike', 'Tricycle', 'Taxi', or 'Truck'."
            },
            transportReasoning: {
              type: Type.STRING,
              description: "Explanation of why this transport mode is recommended based on total size and weight."
            },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: {
                    type: Type.STRING,
                    description: "The name of the identified object.",
                  },
                  estimatedWeight: {
                    type: Type.STRING,
                    description: "The estimated weight (e.g., '2.5 kg', '150 g').",
                  },
                  estimatedDimensions: {
                    type: Type.STRING,
                    description: "The estimated physical dimensions (e.g., '10cm x 5cm x 2cm', 'Diameter: 15cm').",
                  },
                  isFragile: {
                    type: Type.BOOLEAN,
                    description: "Whether the object is likely fragile and requires delicate handling.",
                  },
                  packagingRecommendation: {
                    type: Type.STRING,
                    description: "Suggested packaging materials for safe transport (e.g., 'Bubble wrap and sturdy carton').",
                  },
                  reasoning: {
                    type: Type.STRING,
                    description: "Explanation of how the weight and dimensions were estimated based on visual cues.",
                  },
                  confidence: {
                    type: Type.STRING,
                    description: "Confidence level of the estimate: 'High', 'Medium', or 'Low'.",
                  }
                },
                required: ["name", "estimatedWeight", "estimatedDimensions", "isFragile", "packagingRecommendation", "reasoning", "confidence"]
              }
            }
          },
          required: ["totalItems", "totalWeight", "totalWeightKg", "recommendedTransport", "transportReasoning", "items"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response from Gemini");
    }

    return JSON.parse(text) as AnalysisResult;
  } catch (error: any) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    
    // If we hit a rate limit/quota error on the Pro model, fallback to the Flash model
    if (!useFallback && (errorMessage.includes('429') || errorMessage.includes('quota') || errorMessage.includes('RESOURCE_EXHAUSTED'))) {
      console.warn("Quota exceeded for Pro model. Falling back to Flash model...");
      return estimateWeights(base64Image, mimeType, true);
    }
    
    throw error;
  }
}
