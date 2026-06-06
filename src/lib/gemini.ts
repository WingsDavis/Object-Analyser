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

export async function estimateWeights(
  base64Image: string, 
  mimeType: string, 
  useFallback = false, 
  language = 'English'
): Promise<AnalysisResult> {
  try {
    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ base64Image, mimeType, useFallback, language }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      if (response.status === 429 && errorData.fallbackRequired) {
        console.warn("Pro model limit reached. Retrying with fallback model...");
        return estimateWeights(base64Image, mimeType, true, language);
      }
      throw new Error(errorData.error || `Server returned status ${response.status}`);
    }

    return await response.json() as AnalysisResult;
  } catch (error) {
    console.error("Error calling object analysis API:", error);
    throw error;
  }
}
