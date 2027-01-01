import type { Metadata } from 'next';

import { NEWSLETTER_PRIVACY_UPDATED, PRIVACY_UPDATED, privacyUpdated } from './privacy-updated';
import { ACCOUNTS } from './sections/accounts';
import { AGE } from './sections/age';
import { AI } from './sections/ai';
import { CHANGES } from './sections/changes';
import { CONTRIBUTE } from './sections/contribute';
import { COOKIES } from './sections/cookies';
import { DEVELOPERS } from './sections/developers';
import { FOLLOWING } from './sections/following';
import { INTERVIEWS } from './sections/interviews';
import { LEARN } from './sections/learn';
import { MESSAGE_LINKS } from './sections/message-links';
import { NEWSLETTER } from './sections/newsletter';
import { RECIPIENTS } from './sections/recipients';
import { REMOVAL } from './sections/removal';
import { RETENTION } from './sections/retention';
import { RIGHTS } from './sections/rights';
import { TRANSFERS } from './sections/transfers';
import { VISITORS } from './sections/visitors';
import { WHO } from './sections/who';
import { LegalPage, type LegalSection } from '@/components/layout/legal-page';
import { newsletterAudience } from '@/lib/env.public';
import { INTERVIEWS_OPEN_TO_EVERYONE } from '@/lib/interviews/interviews-parts';
import { pageMetadata } from '@/lib/seo/page-metadata';
import { hasFollowPrompts } from '@/lib/shell/follow-prompt';

export const metadata: Metadata = pageMetadata({
  title: 'Privacy policy',
  description:
    'What personal data GitRanks and GitRanks Contribute process about developers, signed-in users, maintainers and visitors, why, who receives it, how long it is kept, and how to remove your data.',
  path: '/privacy',
});

/*
 * The Privacy policy. Short on purpose: the information GDPR Articles 13 and 14 require, and no promise the law
 * doesn't. Retention is stated by criteria (Art. 13(2)(a) allows it), not periods. The Privacy tab and its removal
 * dialog link to #removal: keep that anchor. It covers GitRanks, Contribute included (#contribute). Have a lawyer
 * review it.
 *
 * Each section is a file of `sections/`; they are listed here in the order the page shows them.
 */

const sections: LegalSection[] = [
  WHO,
  DEVELOPERS,
  ACCOUNTS,
  CONTRIBUTE,
  LEARN,
  INTERVIEWS,
  FOLLOWING,
  MESSAGE_LINKS,
  NEWSLETTER,
  VISITORS,
  AI,
  RECIPIENTS,
  TRANSFERS,
  RETENTION,
  REMOVAL,
  RIGHTS,
  COOKIES,
  AGE,
  CHANGES,
];

export default function Privacy() {
  // Interviews' section waits until Interviews is open to everyone; the page stays today's, byte for byte, till then.
  // The one on links in our messages waits the same way, until the site links our Telegram channel, and the weekly
  // email's until the site offers the email to anyone.
  const newsletter = newsletterAudience() !== 'off';
  const waiting = new Set<string>();
  if (!INTERVIEWS_OPEN_TO_EVERYONE) waiting.add('interviews');
  if (!hasFollowPrompts()) waiting.add('message-links');
  if (!newsletter) waiting.add('newsletter');
  return (
    <LegalPage
      title="Privacy policy"
      sections={sections.filter((section) => !waiting.has(section.id))}
      updated={privacyUpdated(INTERVIEWS_OPEN_TO_EVERYONE, newsletter ? NEWSLETTER_PRIVACY_UPDATED : PRIVACY_UPDATED)}
    />
  );
}
