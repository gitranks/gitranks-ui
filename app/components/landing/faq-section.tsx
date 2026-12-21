import type { Route } from 'next';
import Link from 'next/link';

import { LandingSection } from './landing-ui';
import { percent } from './tiers-section';
import { RANK_DESCRIPTIONS, TIER_FRACTIONS } from '@/app/app.consts';
import { QuestionsBlock } from '@/components/questions-block/questions-block';

const FAQ: { q: string; a: string; link?: { href: string; label: string; nofollow?: boolean } }[] = [
  {
    q: 'How is my GitHub rank calculated?',
    a: `There are three rankings. ${RANK_DESCRIPTIONS.s.title}: ${RANK_DESCRIPTIONS.s.descriptionList} ${RANK_DESCRIPTIONS.c.title}: ${RANK_DESCRIPTIONS.c.descriptionList} ${RANK_DESCRIPTIONS.f.title}: ${RANK_DESCRIPTIONS.f.descriptionList}`,
    link: { href: '/methodology', label: 'How rankings work' },
  },
  {
    q: 'Why am I not ranked?',
    a: `Each ranking has a minimum. ${RANK_DESCRIPTIONS.s.notRankedMessage} ${RANK_DESCRIPTIONS.c.notRankedMessage} ${RANK_DESCRIPTIONS.f.notRankedMessage}`,
  },
  {
    q: 'What do the tiers mean?',
    a: `Tiers group ranked profiles by share: Rookie is the bottom ${percent(TIER_FRACTIONS[0])} and Legend the top ${percent(TIER_FRACTIONS[6])}. Each tier has five levels. The cut-offs are recalculated every Monday.`,
  },
  {
    q: 'Can I refresh my profile?',
    a: 'Signed-in developers can refresh their own profile once a day from their profile page, in return for a star on the GitRanks repository.',
  },
  {
    q: 'How do I add a badge to my README?',
    a: 'Open the badge builder, find your profile, repository or organization, and pick one of the badges it has. Copy the Markdown or HTML into your README: on GitHub the badge follows light and dark.',
    link: { href: '/badge/builder', label: 'Badge builder', nofollow: true },
  },
];

export const FaqSection = () => (
  <LandingSection id="faq" eyebrow="Questions" title="How GitRanks works">
    <QuestionsBlock
      variant="details"
      jsonLd
      className="grid gap-x-8 lg:grid-cols-2"
      items={FAQ.map(({ q, a, link }) => ({
        question: q,
        answerText: a,
        answer: (
          <>
            {a}
            {link && (
              <>
                {' '}
                <Link
                  href={link.href as Route}
                  rel={link.nofollow ? 'nofollow' : undefined}
                  prefetch={false}
                  className="text-link underline"
                >
                  {link.label}
                </Link>
              </>
            )}
          </>
        ),
      }))}
    />
  </LandingSection>
);
