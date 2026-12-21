import { learnReviewMinePath } from './mine-paths';
import type { ReviewSide } from './review';

// In the browser only, from the person's own route: what the review reads once the page is up.

/**
 * The person's review from its route: `'signed-out'` when the session is gone or needs a new sign-in; null when there
 * is none (Learn not open to them), and on any failure.
 */
export async function readReviewSide(course: string | null): Promise<ReviewSide | 'signed-out' | null> {
  try {
    const res = await fetch(learnReviewMinePath(course), { cache: 'no-store' });
    if (!res.ok) return null;
    const { review, signedOut } = (await res.json()) as { review?: ReviewSide | null; signedOut?: boolean };
    if (signedOut === true) return 'signed-out';
    return review && Array.isArray(review.items) ? review : null;
  } catch {
    return null;
  }
}
