import { auth } from './firebase';
import { checkRateLimit } from './rate-limit';

const RATE_LIMIT = 20;

export interface TavilyArticle {
  title: string;
  url: string;
  description: string;
  favicon?: string;
}

export async function searchTavily(query: string, grade?: string): Promise<TavilyArticle[]> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('User not authenticated.');
  }

  const rateLimitResult = await checkRateLimit(currentUser.uid, 'search', RATE_LIMIT);
  if (!rateLimitResult.allowed) {
    throw new Error('Too many requests. Please wait before trying again.');
  }

  const apiKey = process.env.NEXT_PUBLIC_TAVILY_API_KEY;
  if (!apiKey) {
    throw new Error('API key not configured');
  }

  const searchQuery = grade
    ? `${query} ${grade} grade educational resources`
    : `${query} educational resources`;

  const response = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      api_key: apiKey,
      query: searchQuery,
      search_depth: 'basic',
      max_results: 5,
      include_answer: false,
      include_raw_content: false,
      include_domains: [],
      exclude_domains: [],
    }),
  });

  if (!response.ok) {
    throw new Error('Tavily API request failed');
  }

  const data = await response.json();

  return (
    data.results?.map((result: { title: string; url: string; content?: string; snippet?: string; favicon?: string }) => ({
      title: result.title,
      url: result.url,
      description: result.content || result.snippet || '',
      favicon: result.favicon || '',
    })) || []
  );
}
