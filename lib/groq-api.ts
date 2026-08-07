import { auth } from './firebase';
import { checkRateLimit } from './rate-limit';

const RATE_LIMIT = 30;

const SYSTEM_PROMPT =
  "You are StudyPilot, the world's most advanced AI study companion. Help students of any age, any country, any subject. Always explain clearly and simply. Use relatable examples. Be encouraging and friendly. Respond in the same language the student writes in.";

export async function askGroq(userPrompt: string): Promise<string> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('User not authenticated.');
  }

  const rateLimitResult = await checkRateLimit(currentUser.uid, 'ask', RATE_LIMIT);
  if (!rateLimitResult.allowed) {
    throw new Error('Too many requests. Please wait before trying again.');
  }

  const apiKey = process.env.NEXT_PUBLIC_GROQ_API_KEY;
  if (!apiKey) {
    throw new Error('API key not configured');
  }

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'openai/gpt-oss-120b',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: 1000,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      typeof errorData === 'object' && errorData !== null && 'error' in errorData
        ? String((errorData as { error?: { message?: string } }).error?.message || 'Groq API request failed')
        : 'Groq API request failed'
    );
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || 'I could not generate a response this time.';
}
