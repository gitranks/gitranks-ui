import { Link } from '@/components/shared/link/link';
import { NEWSLETTER_CONSENT, NEWSLETTER_PRIVACY_PATH } from '@/lib/newsletter/newsletter-copy';
import { cn } from '@/lib/utils';

/** What a press of Subscribe agrees to, under every button that subscribes. */
export const NewsletterConsent = ({ id, className }: { id?: string; className?: string }) => (
  <span id={id} className={cn('block max-w-prose text-xs text-pretty text-muted-foreground', className)}>
    {NEWSLETTER_CONSENT} <Link href={NEWSLETTER_PRIVACY_PATH}>Privacy policy</Link>.
  </span>
);
