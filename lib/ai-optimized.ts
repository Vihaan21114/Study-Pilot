import { useState } from "react";
import { askGemini } from "./gemini";
import { cache } from "./cache";

// Optimized AI service with caching and instant loading
export class OptimizedAIService {
  private static instance: OptimizedAIService;
  private pendingRequests = new Map<string, Promise<string>>();

  static getInstance(): OptimizedAIService {
    if (!OptimizedAIService.instance) {
      OptimizedAIService.instance = new OptimizedAIService();
    }
    return OptimizedAIService.instance;
  }

  // Get AI response with caching and deduplication
  async getResponse(prompt: string, showLoader: boolean = true): Promise<string> {
    // Check cache first
    const cachedResponse = cache.getCachedAIResponse(prompt);
    if (cachedResponse) {
      return cachedResponse;
    }

    // Check if same request is already pending
    if (this.pendingRequests.has(prompt)) {
      return this.pendingRequests.get(prompt)!;
    }

    // Create new request
    const requestPromise = this.makeRequest(prompt);
    this.pendingRequests.set(prompt, requestPromise);

    try {
      const response = await requestPromise;
      
      // Cache the response
      cache.setCachedAIResponse(prompt, response);
      
      return response;
    } finally {
      // Clean up pending request
      this.pendingRequests.delete(prompt);
    }
  }

  private async makeRequest(prompt: string): Promise<string> {
    try {
      return await askGemini(prompt);
    } catch (error) {
      console.error('AI request failed:', error);
      throw error;
    }
  }

  // Batch multiple AI requests
  async batchRequests(prompts: string[]): Promise<string[]> {
    const requests = prompts.map(prompt => this.getResponse(prompt));
    return Promise.all(requests);
  }

  // Clear AI cache
  clearCache() {
    cache.clearCache();
  }
}

// Export singleton instance
export const aiService = OptimizedAIService.getInstance();

// Hook for using AI with loading states
export function useAI() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getResponse = async (prompt: string): Promise<string | null> => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await aiService.getResponse(prompt);
      return response;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    getResponse,
    isLoading,
    error,
    clearError: () => setError(null)
  };
}
