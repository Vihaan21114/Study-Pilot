import { NextRequest, NextResponse } from 'next/server';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

const RATE_LIMIT = 20; // 20 requests per hour
const RATE_LIMIT_WINDOW = 60 * 60 * 1000; // 1 hour in milliseconds

async function checkRateLimit(userId: string, endpoint: string): Promise<{ allowed: boolean; resetAt?: number }> {
  try {
    const rateLimitRef = doc(db, 'users', userId, 'rateLimits', endpoint);
    const rateLimitSnap = await getDoc(rateLimitRef);
    
    const now = Date.now();
    
    if (!rateLimitSnap.exists()) {
      // First time user, initialize rate limit
      await setDoc(rateLimitRef, {
        count: 1,
        resetAt: now + RATE_LIMIT_WINDOW
      });
      return { allowed: true };
    }
    
    const data = rateLimitSnap.data() as any;
    
    // Check if window has expired
    if (now > data.resetAt) {
      // Reset counter
      await setDoc(rateLimitRef, {
        count: 1,
        resetAt: now + RATE_LIMIT_WINDOW
      });
      return { allowed: true };
    }
    
    // Check if user has exceeded limit
    if (data.count >= RATE_LIMIT) {
      return { allowed: false, resetAt: data.resetAt };
    }
    
    // Increment counter
    await setDoc(rateLimitRef, {
      count: data.count + 1,
      resetAt: data.resetAt
    });
    
    return { allowed: true };
  } catch (error) {
    console.error('Rate limit check failed:', error);
    // Allow request if rate limit check fails
    return { allowed: true };
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 401 }
      );
    }

    // Check rate limit
    const rateLimitResult = await checkRateLimit(userId, 'search');
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait before trying again.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { query, grade } = body;

    if (!query) {
      return NextResponse.json(
        { error: 'Query is required' },
        { status: 400 }
      );
    }

    const apiKey = process.env.TAVILY_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'API key not configured' },
        { status: 500 }
      );
    }

    const searchQuery = grade ? `${query} ${grade} grade educational resources` : `${query} educational resources`;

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
      const errorData = await response.json().catch(() => ({}));
      return NextResponse.json(
        { error: 'Tavily API request failed', details: errorData },
        { status: response.status }
      );
    }

    const data = await response.json();
    
    // Transform the results to match the expected format
    const articles = data.results?.map((result: any) => ({
      title: result.title,
      url: result.url,
      description: result.content || result.snippet || '',
      favicon: result.favicon || ''
    })) || [];

    return NextResponse.json({
      articles
    });

  } catch (error) {
    console.error('Search API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
