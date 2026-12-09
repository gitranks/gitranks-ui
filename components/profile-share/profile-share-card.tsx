import type { ReactElement } from 'react';

import { Mark } from '@/badge/v3/glyphs';
import { SOCIAL_CARD_SIZE } from '@/badge/v3/links';
import { MARK_LIGHT } from '@/badge/v3/schemes';
import {
  SHARE_CARD_INNER_WIDTH,
  SHARE_CARD_WORDS_WIDTH,
  type ShareCard,
  type ShareCardCount,
  type ShareCardFact,
  type ShareCardNumbers,
  shareCardAddressSize,
  shareCardFactText,
  shareCardFiguresOf,
  shareCardIdentityOf,
  shareCardSecondOf,
  shareCardWordsSize,
} from '@/lib/profile-share/share-card';
import { CARD_COLORS } from '@/lib/social-card/card-parts';

/*
 * The picture a posted link to a profile shows. Plain elements in the card's inline styles: the server draws them as a
 * PNG, and the design catalogue draws the same elements. Light colours only. The person at the top, their strongest
 * fact in violet in the middle, their numbers and the site at the foot; the avatar, the login and the lead stay in the
 * centre square, which messengers crop to.
 */

/** The avatar in its circle with a 2px rule, on a grey disk that shows when it could not be fetched. */
function Avatar({ src, size }: Readonly<{ src: string | null; size: number }>) {
  const inner = size - 4;
  return (
    <div
      style={{
        display: 'flex',
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: size / 2,
        border: `2px solid ${CARD_COLORS.rule}`,
        backgroundColor: CARD_COLORS.rule,
      }}
    >
      {src && <img src={src} alt="" width={inner} height={inner} style={{ borderRadius: inner / 2 }} />}
    </div>
  );
}

/** The avatar and the login, smaller in two steps for a long login, never wrapped. */
function Identity({ card, avatar }: Readonly<{ card: ShareCard; avatar: string | null }>) {
  const type = shareCardIdentityOf(card.login);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: type.gap }}>
      <Avatar src={avatar} size={type.avatar} />
      <div style={{ display: 'flex', fontSize: type.size, fontWeight: 700, whiteSpace: 'nowrap' }}>{card.login}</div>
    </div>
  );
}

/** A run of text that keeps its spaces where it meets the next one. */
const Run = ({ text, color, weight }: Readonly<{ text: string; color: string; weight?: number }>) => (
  <span style={{ whiteSpace: 'pre', color, fontWeight: weight ?? 400 }}>{text}</span>
);

/** Words as flex items a space apart, so a line wraps between words as text would, each run in its own colour. */
function Words({ runs, size }: Readonly<{ runs: { text: string; color: string; weight?: number }[]; size: number }>) {
  const words = runs.flatMap((run) => run.text.split(' ').map((word) => ({ ...run, text: word })));
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        columnGap: Math.round(size * 0.28),
        fontSize: size,
      }}
    >
      {words.map((word, at) => (
        <span key={`${word.text}-${at}`} style={{ color: word.color, fontWeight: word.weight ?? 400 }}>
          {word.text}
        </span>
      ))}
    </div>
  );
}

/** The next fact, smaller: the fact in ink, its list's size in grey; the fact alone when both would not fit one line. */
function Second({ fact }: Readonly<{ fact: ShareCardFact }>) {
  const { size, withListSize } = shareCardSecondOf(fact);
  return (
    <div style={{ display: 'flex', marginTop: 20, maxWidth: SHARE_CARD_INNER_WIDTH }}>
      <Words
        size={size}
        runs={[
          { text: shareCardFactText(fact), color: CARD_COLORS.ink, weight: 600 },
          ...(withListSize ? [{ text: `· ${fact.size}`, color: CARD_COLORS.muted }] : []),
        ]}
      />
    </div>
  );
}

/** A rank or a tier, large and violet, then its words, its list's size and the next fact. */
function FactLead({ fact, second }: Readonly<{ fact: ShareCardFact; second: ShareCardFact | null }>) {
  const big =
    fact.variant === 'tier'
      ? { fontFamily: 'Inter', fontSize: 124, letterSpacing: -3 }
      : { fontFamily: 'JetBrains Mono', fontSize: 140, letterSpacing: -2 };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div
        style={{
          display: 'flex',
          ...big,
          fontWeight: 700,
          lineHeight: 1,
          color: CARD_COLORS.violet,
          whiteSpace: 'nowrap',
        }}
      >
        {fact.big}
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          marginTop: 10,
          maxWidth: SHARE_CARD_WORDS_WIDTH,
          fontSize: shareCardWordsSize(fact.words),
          fontWeight: 700,
          lineHeight: 1.15,
          textAlign: 'center',
        }}
      >
        {fact.words}
      </div>
      <div style={{ display: 'flex', marginTop: 6, fontSize: 28, color: CARD_COLORS.muted }}>{fact.size}</div>
      {second && <Second fact={second} />}
    </div>
  );
}

/**
 * The counts as the lead: each a violet figure over its label, larger when there is one, smaller when the row would
 * leave the centre square; then the top language.
 */
function NumbersLead({ numbers }: Readonly<{ numbers: ShareCardNumbers }>) {
  const { size, gap } = shareCardFiguresOf(numbers.counts);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ display: 'flex', gap }}>
        {numbers.counts.map((count) => (
          <div key={count.list} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                display: 'flex',
                fontFamily: 'JetBrains Mono',
                fontSize: size,
                fontWeight: 700,
                lineHeight: 1,
                color: CARD_COLORS.violet,
                whiteSpace: 'nowrap',
              }}
            >
              {count.value}
            </div>
            <div style={{ display: 'flex', fontSize: 28, fontWeight: 600 }}>{count.label}</div>
          </div>
        ))}
      </div>
      {numbers.topLanguage && (
        <div style={{ display: 'flex', marginTop: 22, fontSize: 28 }}>
          <Run text="Top language: " color={CARD_COLORS.muted} />
          <Run text={numbers.topLanguage} color={CARD_COLORS.ink} weight={600} />
        </div>
      )}
    </div>
  );
}

/** The counts under a rank or a tier: "412 stars · 37 contribution stars · 120 followers", the figures in ink. */
function NumbersRow({ counts }: Readonly<{ counts: ShareCardCount[] }>) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', fontSize: 24 }}>
      {counts.map((count, at) => (
        <div key={count.list} style={{ display: 'flex' }}>
          {at > 0 && <Run text=" · " color={CARD_COLORS.muted} />}
          <Run text={count.value} color={CARD_COLORS.ink} weight={600} />
          <Run text={` ${count.label}`} color={CARD_COLORS.muted} />
        </div>
      ))}
    </div>
  );
}

/** The site: the mark and the wordmark on the left, the profile's address on the right. */
function Foot({ card }: Readonly<{ card: ShareCard }>) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Mark size={36} colors={MARK_LIGHT} />
        <div style={{ display: 'flex', fontSize: 30, fontWeight: 700 }}>gitranks</div>
      </div>
      <div
        style={{
          display: 'flex',
          fontFamily: 'JetBrains Mono',
          fontWeight: 700,
          fontSize: shareCardAddressSize(card.login),
          color: CARD_COLORS.muted,
        }}
      >
        {card.address}
      </div>
    </div>
  );
}

/**
 * A profile's share picture. `avatar` is the image to draw: a data URI on the server, which fetches it first; null
 * draws a grey disk.
 */
export function ProfileShareCard({ card, avatar }: Readonly<{ card: ShareCard; avatar: string | null }>): ReactElement {
  return (
    <div
      style={{
        width: SOCIAL_CARD_SIZE.width,
        height: SOCIAL_CARD_SIZE.height,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '60px 72px',
        background: CARD_COLORS.paper,
        color: CARD_COLORS.ink,
        fontFamily: 'Inter',
        borderTop: `12px solid ${CARD_COLORS.violet}`,
      }}
    >
      <Identity card={card} avatar={avatar} />
      {card.lead.variant === 'numbers' ? (
        <NumbersLead numbers={card.lead} />
      ) : (
        <FactLead fact={card.lead} second={card.second} />
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18, width: '100%' }}>
        {card.numbers.length > 0 && <NumbersRow counts={card.numbers} />}
        <Foot card={card} />
      </div>
    </div>
  );
}
