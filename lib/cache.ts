import { getCurrentUser } from "@/lib/auth";
import { getUserData, saveUserData } from "@/lib/db";

// Cache keys
const CACHE_KEYS = {
  PROFILE: 'studypilot_cache_profile',
  SUBJECTS: 'studypilot_cache_subjects',
  TODOS: 'studypilot_cache_todos',
  SCHEDULE: 'studypilot_cache_schedule',
  NOTES: 'studypilot_cache_notes',
  SYLLABUS: 'studypilot_cache_syllabus',
  LAST_SYNC: 'studypilot_cache_last_sync'
};

// Cache duration in milliseconds (5 minutes)
const CACHE_DURATION = 5 * 60 * 1000;

// AI response cache
const AI_CACHE_KEY = 'studypilot_ai_cache';
const AI_CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

export const cache = {
  // Check if cache is valid
  isCacheValid: (cacheKey: string): boolean => {
    const cached = localStorage.getItem(cacheKey);
    if (!cached) return false;
    
    const data = JSON.parse(cached);
    return Date.now() - data.timestamp < CACHE_DURATION;
  },

  // Get cached data
  getCachedData: (cacheKey: string) => {
    const cached = localStorage.getItem(cacheKey);
    if (!cached) return null;
    
    const data = JSON.parse(cached);
    if (Date.now() - data.timestamp >= CACHE_DURATION) {
      localStorage.removeItem(cacheKey);
      return null;
    }
    
    return data.value;
  },

  // Set cached data
  setCachedData: (cacheKey: string, value: any) => {
    localStorage.setItem(cacheKey, JSON.stringify({
      value,
      timestamp: Date.now()
    }));
  },

  // AI response caching
  getCachedAIResponse: (prompt: string): string | null => {
    const cache = localStorage.getItem(AI_CACHE_KEY);
    if (!cache) return null;
    
    const data = JSON.parse(cache);
    const cached = data[prompt];
    
    if (!cached || Date.now() - cached.timestamp >= AI_CACHE_DURATION) {
      delete data[prompt];
      localStorage.setItem(AI_CACHE_KEY, JSON.stringify(data));
      return null;
    }
    
    return cached.response;
  },

  setCachedAIResponse: (prompt: string, response: string) => {
    const cache = localStorage.getItem(AI_CACHE_KEY) || '{}';
    const data = JSON.parse(cache);
    
    data[prompt] = {
      response,
      timestamp: Date.now()
    };
    
    localStorage.setItem(AI_CACHE_KEY, JSON.stringify(data));
  },

  // Clear all cache
  clearCache: () => {
    Object.values(CACHE_KEYS).forEach(key => localStorage.removeItem(key));
    localStorage.removeItem(AI_CACHE_KEY);
  }
};

// Debounced write operations
export class DebouncedWriter {
  private timeoutId: NodeJS.Timeout | null = null;
  private pendingData: any = {};
  private userId: string;

  constructor(userId: string) {
    this.userId = userId;
  }

  // Debounce save operation
  debounceSave(dataType: string, data: any, delay: number = 1000) {
    this.pendingData[dataType] = data;
    
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
    
    this.timeoutId = setTimeout(async () => {
      try {
        await this.flushPendingData();
      } catch (error) {
        console.error('Error saving debounced data:', error);
      }
    }, delay);
  }

  // Immediately save all pending data
  private async flushPendingData() {
    if (Object.keys(this.pendingData).length === 0) return;
    
    const dataToSave = { ...this.pendingData };
    this.pendingData = {};
    
    const currentUser = getCurrentUser();
    if (!currentUser) return;

    // Get existing data
    const existingDataResult = await getUserData(currentUser.uid);
    const existingData = existingDataResult.success ? existingDataResult.data : {};
    
    // Merge with existing data
    const mergedData = {
      ...existingData,
      ...dataToSave,
      lastUpdated: new Date().toISOString()
    };
    
    await saveUserData(currentUser.uid, mergedData);
    
    // Update cache
    Object.entries(dataToSave).forEach(([key, value]) => {
      cache.setCachedData(`studypilot_cache_${key.toLowerCase()}`, value);
    });
  }

  // Force immediate save
  async saveNow() {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
    await this.flushPendingData();
  }
}

// Global debounced writer instance
let debouncedWriter: DebouncedWriter | null = null;

export const getDebouncedWriter = () => {
  const currentUser = getCurrentUser();
  if (!currentUser) return null;
  
  if (!debouncedWriter || debouncedWriter['userId'] !== currentUser.uid) {
    debouncedWriter = new DebouncedWriter(currentUser.uid);
  }
  
  return debouncedWriter;
};
