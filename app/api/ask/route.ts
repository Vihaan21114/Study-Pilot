import { NextRequest, NextResponse } from 'next/server';
import { doc, getDoc, setDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

const RATE_LIMIT = 30; // 30 requests per hour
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
    const rateLimitResult = await checkRateLimit(userId, 'ask');
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait before trying again.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { prompt } = body;

    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'API key not configured' },
        { status: 500 }
      );
    }

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model:  'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: 'You are StudyPilot, the world\'s most advanced AI study companion. Help students of any age, any country, any subject. Always explain clearly and simply. Use relatable examples. Be encouraging and friendly. Respond in the same language the student writes in.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 1000,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return NextResponse.json(
        { error: 'Groq API request failed', details: errorData },
        { status: response.status }
      );
    }

    const data = await response.json();
    const aiResponse = data.choices?.[0]?.message?.content || '';

    return NextResponse.json({
      response: aiResponse
    });

  } catch (error) {
    console.error('Ask API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
