import type { ReactElement } from 'react';

import { Mark } from '@/badge/v3/glyphs';
import { SOCIAL_CARD_SIZE } from '@/badge/v3/links';
import { MARK_LIGHT, MARK_NIGHT, type MarkColors } from '@/badge/v3/schemes';
import {
  type ShareCard,
  type ShareCardCount,
  type ShareCardFact,
  type ShareCardNumbers,
  shareCardFactText,
} from '@/lib/profile-share/share-card';
import type { ShareCardTheme } from '@/lib/profile-share/share-card.types';
import {
  SHARE_CARD_INNER_WIDTH,
  SHARE_CARD_WORDS_WIDTH,
  shareCardAddressSize,
  shareCardFiguresOf,
  shareCardIdentityOf,
  shareCardSecondOf,
  shareCardWordsSize,
} from '@/lib/profile-share/share-card-layout';
import { CARD_COLORS } from '@/lib/social-card/card-parts';

/*
 * The picture a posted link to a profile shows. Plain elements in the card's inline styles: the server draws them as a
 * PNG, and the design catalogue draws the same elements. Light, or dark when a link asks for it. The person at the top,
 * their strongest fact in violet in the middle, their numbers and the site at the foot; the avatar, the login and the
 * lead stay in the centre square, which messengers crop to.
 */

/** The picture's colours by role, and the mark's. */
type Colors = { ink: string; muted: string; violet: string; paper: string; rule: string; mark: MarkColors };

/**
 * Light is the colours of the site's other link-preview cards. Dark is the site's dark theme as hex, on its card
 * surface rather than its page's near-black, so the picture's edge shows on a black feed as well as a grey one.
 */
const COLORS: Record<ShareCardTheme, Colors> = {
  light: { ...CARD_COLORS, mark: MARK_LIGHT },
  dark: {
    ink: '#fafafa',
    muted: '#9f9fa9',
    violet: '#a684ff',
    paper: '#18181b',
    rule: '#3f3f46',
    mark: MARK_NIGHT,
  },
};

/** The avatar in its circle with a 2px rule, on a grey disk that shows when it could not be fetched. */
function Avatar({ src, size, colors }: Readonly<{ src: string | null; size: number; colors: Colors }>) {
  const inner = size - 4;
  return (
    <div
      style={{
        display: 'flex',
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: size / 2,
        border: `2px solid ${colors.rule}`,
        backgroundColor: colors.rule,
      }}
    >
      {src && <img src={src} alt="" width={inner} height={inner} style={{ borderRadius: inner / 2 }} />}
    </div>
  );
}

/** The avatar and the login, smaller in two steps for a long login, never wrapped. */
function Identity({ card, avatar, colors }: Readonly<{ card: ShareCard; avatar: string | null; colors: Colors }>) {
  const type = shareCardIdentityOf(card.login);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: type.gap }}>
      <Avatar src={avatar} size={type.avatar} colors={colors} />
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
function Second({ fact, colors }: Readonly<{ fact: ShareCardFact; colors: Colors }>) {
  const { size, withListSize } = shareCardSecondOf(fact);
  return (
    <div style={{ display: 'flex', marginTop: 20, maxWidth: SHARE_CARD_INNER_WIDTH }}>
      <Words
        size={size}
        runs={[
          { text: shareCardFactText(fact), color: colors.ink, weight: 600 },
          ...(withListSize ? [{ text: `· ${fact.size}`, color: colors.muted }] : []),
        ]}
      />
    </div>
  );
}

/** A rank or a tier, large and violet, then its words, its list's size and the next fact. */
function FactLead({
  fact,
  second,
  colors,
}: Readonly<{ fact: ShareCardFact; second: ShareCardFact | null; colors: Colors }>) {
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
          color: colors.violet,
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
      <div style={{ display: 'flex', marginTop: 6, fontSize: 28, color: colors.muted }}>{fact.size}</div>
      {second && <Second fact={second} colors={colors} />}
    </div>
  );
}

/**
 * The counts as the lead: each a violet figure over its label, larger when there is one, smaller when the row would
 * leave the centre square; then the top language.
 */
function NumbersLead({ numbers, colors }: Readonly<{ numbers: ShareCardNumbers; colors: Colors }>) {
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
                color: colors.violet,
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
          <Run text="Top language: " color={colors.muted} />
          <Run text={numbers.topLanguage} color={colors.ink} weight={600} />
        </div>
      )}
    </div>
  );
}

/** The counts under a rank or a tier: "412 stars · 37 contribution stars · 120 followers", the figures in ink. */
function NumbersRow({ counts, colors }: Readonly<{ counts: ShareCardCount[]; colors: Colors }>) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', fontSize: 24 }}>
      {counts.map((count, at) => (
        <div key={count.list} style={{ display: 'flex' }}>
          {at > 0 && <Run text=" · " color={colors.muted} />}
          <Run text={count.value} color={colors.ink} weight={600} />
          <Run text={` ${count.label}`} color={colors.muted} />
        </div>
      ))}
    </div>
  );
}

/** The site: the mark and the wordmark on the left, the profile's address on the right. */
function Foot({ card, colors }: Readonly<{ card: ShareCard; colors: Colors }>) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Mark size={36} colors={colors.mark} />
        <div style={{ display: 'flex', fontSize: 30, fontWeight: 700 }}>gitranks</div>
      </div>
      <div
        style={{
          display: 'flex',
          fontFamily: 'JetBrains Mono',
          fontWeight: 700,
          fontSize: shareCardAddressSize(card.login),
          color: colors.muted,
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
  const colors = COLORS[card.theme];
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
        background: colors.paper,
        color: colors.ink,
        fontFamily: 'Inter',
        borderTop: `12px solid ${colors.violet}`,
      }}
    >
      <Identity card={card} avatar={avatar} colors={colors} />
      {card.lead.variant === 'numbers' ? (
        <NumbersLead numbers={card.lead} colors={colors} />
      ) : (
        <FactLead fact={card.lead} second={card.second} colors={colors} />
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18, width: '100%' }}>
        {card.numbers.length > 0 && <NumbersRow counts={card.numbers} colors={colors} />}
        <Foot card={card} colors={colors} />
      </div>
    </div>
  );
}
