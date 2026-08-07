import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase';

const RATE_LIMIT_WINDOW = 60 * 60 * 1000;

export async function checkRateLimit(
  userId: string,
  endpoint: string,
  limit: number
): Promise<{ allowed: boolean; resetAt?: number }> {
  try {
    const rateLimitRef = doc(db, 'users', userId, 'rateLimits', endpoint);
    const rateLimitSnap = await getDoc(rateLimitRef);

    const now = Date.now();

    if (!rateLimitSnap.exists()) {
      await setDoc(rateLimitRef, {
        count: 1,
        resetAt: now + RATE_LIMIT_WINDOW,
      });
      return { allowed: true };
    }

    const data = rateLimitSnap.data() as { count: number; resetAt: number };

    if (now > data.resetAt) {
      await setDoc(rateLimitRef, {
        count: 1,
        resetAt: now + RATE_LIMIT_WINDOW,
      });
      return { allowed: true };
    }

    if (data.count >= limit) {
      return { allowed: false, resetAt: data.resetAt };
    }

    await setDoc(rateLimitRef, {
      count: data.count + 1,
      resetAt: data.resetAt,
    });

    return { allowed: true };
  } catch (error) {
    console.error('Rate limit check failed:', error);
    return { allowed: true };
  }
}
