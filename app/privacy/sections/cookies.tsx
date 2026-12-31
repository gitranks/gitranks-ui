import { GOOGLE_ANALYTICS_UNTIL } from '../privacy-updated';
import { NewsletterAnswer } from './newsletter';
import { A, B, type LegalSection, List } from '@/components/layout/legal-page';
import { newsletterAudience, visitReportsOn } from '@/lib/env.public';
import { hasFollowPrompts } from '@/lib/shell/follow-prompt';

/** The countries of `lib/visitor-region/europe.ts`, in words that go on from "in". */
const IN_EUROPE =
  'the EU, Iceland, Liechtenstein, Norway, Switzerland and the UK, in the territories of these countries, in Andorra, Monaco, San Marino and Vatican City';

/** What the tab's tag is used for, only while the site is built to report what a visit led to. */
const TabTagUse = () => {
  if (!visitReportsOn('actions')) return null;
  const last = newsletterAudience() === 'off' ? 'or check a badge' : 'check a badge, or subscribe to the weekly email';
  return `The tab sends them to us when you sign in, connect an agent or a key, ${last}, and we use them where there is no such cookie, to count what the post led to; for that, a new account's sign-in session holds a random number that points to the count of the sign-up. We use it for 10 minutes. It leaves the session when you next open a page after that, or when the session ends. `;
};

/** The first-touch cookie, only while the site is built to report visits. */
const FirstTouchNote = () =>
  visitReportsOn('visits') && (
    <li>
      <B>How you first came here</B>: one cookie, gr_ft, for 30 days. It keeps the tag of the post you followed, or the
      site or the campaign you came from, the page you opened and when, so we know which posts bring people. That page
      can be one that names you, such as your own profile. We don&apos;t set it in {IN_EUROPE}, where we can&apos;t tell
      the country, or when your browser sends a privacy signal (Global Privacy Control or Do Not Track). The post&apos;s
      tag and the time also stay in the open tab until you close it, wherever you are. <TabTagUse />
      The visit itself is still counted, as described under <A href="#visitors">Visiting the site</A>. A cookie set
      before you turned the signal on stays until it ends. One set before you came to one of those countries isn&apos;t
      used there, and is removed when you next come from a link to us. You can delete or block the cookie in your
      browser, and the site works the same.
    </li>
  );

/** What the open tab notes of its visit: more while visits are reported, and more again with what they lead to. */
const TabVisitNotes = () => {
  if (!visitReportsOn('visits')) return 'which post links have already been counted';
  const signedOut = visitReportsOn('actions') ? ', that you were signed out then (until you sign in)' : '';
  return `which post links have already been counted and when, whether the tab's first page was counted${signedOut}`;
};

/** The note of the line that links our Telegram channel, only while some page draws that line. */
const FollowPromptNote = () =>
  hasFollowPrompts() && (
    <li>
      <B>A Telegram line you closed</B>: when you close the line under a page that links our Telegram channel, one
      entry, follow-prompt-closed, stays in this browser&apos;s local storage until you clear the site&apos;s data, so
      the line doesn&apos;t come back; it never leaves your browser.
    </li>
  );

export const COOKIES: LegalSection = {
  id: 'cookies',
  title: 'Cookies',
  body: (
    <List>
      <li>
        <B>Needed for the site</B>: the sign-in session, a cookie that tells the page you&apos;re signed in, short-lived
        security cookies during sign-in, and Cloudflare&apos;s security cookies.
      </li>
      <li>
        <B>Seeing an issue in full</B>: when you press &quot;See the full issue&quot; before you sign in, one cookie,
        for 10 minutes, carries the press through the GitHub sign-in, so the issue shows in full when you return.
      </li>
      <li>
        <B>Preferences</B>: one cookie, gr_last_bar, that keeps which bar you saw last, Learn&apos;s or
        Contribute&apos;s, so Settings opens with the same one. It lasts a year and is renewed on each page that shows
        either bar. For a year, one cookie notes that you opened your Skills tab, so it isn&apos;t marked as new again.
        For 7 days, one notes your GitHub name while you have an open Unsung hero application.
      </li>
      <FirstTouchNote />
      <li>
        <B>Links in our emails</B>: when you open one that changes what we send you or show, one cookie keeps the
        link&apos;s key for 15 minutes, so the page&apos;s buttons work.
      </li>
      <li>
        <B>Analytics</B>: none. We count visits with Cloudflare Web Analytics, which sets no cookies and keeps nothing
        in your browser. Until {GOOGLE_ANALYTICS_UNTIL} the site used Google Analytics; the cookies it left are removed
        when you next open the site.
      </li>
      <li>
        <B>In your browser, for the open tab</B>: <TabVisitNotes />, how the tab&apos;s visit began, the last link to
        Contribute you followed, which setup steps were counted, whether you visit from Europe, and what lets a page go
        on after a sign-in, a refresh or a reload.
      </li>
      <li>
        <B>In your browser for longer, to make the site work</B>: your theme, the languages and the course view you
        picked, <NewsletterAnswer />
        your time zone as you last sent it, and the day your last visit counted for daily updates, with your GitHub
        name: these have no end date. The step you were on in Contribute&apos;s start: 30 days. The issue you hold or
        have opened: until the hold ends, or a day. A lesson answer you gave before signing in: an hour. Each goes when
        its page next looks at it after that time, or when you clear the site&apos;s data.
      </li>
      <li>
        <B>In your browser for longer, to count, outside Europe only</B>: the last link to Contribute you followed and
        the first site or campaign that brought you (for 30 days, to count a connect), and which setup steps were
        counted (no end date). In {IN_EUROPE}, and where we can&apos;t tell the country, nothing we keep in your browser
        to learn what brings people here outlives the open tab.
      </li>
      <FollowPromptNote />
    </List>
  ),
};
