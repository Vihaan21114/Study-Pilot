import { askGroq } from './groq-api';

export async function askGemini(userPrompt: string) {
  return askGroq(userPrompt);
}
