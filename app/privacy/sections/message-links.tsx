import { type LegalSection, P } from '@/components/layout/legal-page';

/** Shown only while the site links our Telegram channel (`app/privacy/page.tsx`): our messages may link it from then. */
export const MESSAGE_LINKS: LegalSection = {
  id: 'message-links',
  title: 'Links at the end of our messages',
  body: (
    <P>
      The monthly email about the packages you follow, and at most once a month a rank update our Telegram bot sends
      you, may end with a line that links our Telegram channel. Basis: legitimate interests (Article 6(1)(f)), in
      telling people who get updates from us about our other updates.
    </P>
  ),
};
