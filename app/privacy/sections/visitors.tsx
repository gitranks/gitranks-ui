import { A, B, type LegalSection, List } from '@/components/layout/legal-page';
import { visitReportsOn } from '@/lib/env.public';

/** Visits that began with a link of ours or on another site; while the site is built without them, the clicks on our posts. */
const PostVisits = () =>
  visitReportsOn('visits') ? (
    <li>
      <B>Visits from our posts, badges and other sites</B>: when you open GitRanks from a link in one of our posts, from
      a badge, or from another site, such as a social network or an AI assistant, we keep a record of the visit: your IP
      address, the country of that address, your browser and whether a program drives it, the page you opened, the site
      you came from, the campaign named in the link, and the time. A visitor is counted once a day for each link. The IP
      address goes after 90 days, the rest stays. We count the visit also where we set no cookie for it, and when your
      browser sends a privacy signal (Global Privacy Control or Do Not Track). With a signal we don&apos;t store your IP
      address: we read its country from it, use it to count you once a day, and drop it. See{' '}
      <A href="#cookies">Cookies</A>. A link from here to roleford.com carries the tag of the post that brought you: it
      names the post, not you. Basis: legitimate interests, in knowing which posts work.
    </li>
  ) : (
    <li>
      <B>Links in our posts</B>: when you open GitRanks from a link in one of our social posts, we count the click with
      your IP address, browser and the page you came from. Basis: legitimate interests, in knowing which posts work.
    </li>
  );

/** The counts of what a visit led to, only while the site is built to report them. */
const VisitOutcomes = () =>
  visitReportsOn('actions') && (
    <li>
      <B>What a visit leads to</B>: we count every new sign-up, and each agent, key or badge added by a visitor whose
      first visit we know. The count holds the day and, when we know them, the post, the site or the campaign that first
      brought you, the first page you opened and when. We don&apos;t add your name or your account to it. Basis:
      legitimate interests, in knowing which posts work.
    </li>
  );

export const VISITORS: LegalSection = {
  id: 'visitors',
  title: 'Visiting the site',
  body: (
    <List>
      <li>
        <B>Technical data</B>: IP address, browser and server logs, used for security, rate limits and to keep the site
        running. Basis: legitimate interests.
      </li>
      <li>
        <B>Analytics</B>: Cloudflare Web Analytics counts page views and how fast pages load, with the page, the site
        you came from, your country, your browser and the type of your device. It sets no cookies (see{' '}
        <A href="#cookies">Cookies</A>). Basis: legitimate interests, in knowing how the site is used.
      </li>
      <PostVisits />
      <VisitOutcomes />
      <li>
        <B>Ways into Contribute</B>: when you follow a link to GitRanks Contribute on our site, or a visit starts on one
        of its pages, we count it with the page, which link it was (and the profile, on a profile page), whether you
        were signed in, the campaign tags in the address and the site you came from, and whether you then connected a
        key or an agent (counted with the first site or campaign that brought you in the last 30 days, or in the open
        tab alone, where we keep nothing longer; see <A href="#cookies">Cookies</A>). Your IP address and browser only
        tell one day&apos;s visitors apart, as a code that can no longer be traced back once the day is over; neither is
        stored. On your own profile, the profile is not kept. Basis: legitimate interests, in knowing which pages bring
        people to Contribute.
      </li>
      <li>
        <B>Learn pages</B>: when a Learn page is opened or a block about Learn is shown, clicked or closed, we count it
        with the page, the lesson, and whether you were signed in; your IP address and browser are used as above and not
        stored. Basis: legitimate interests, in knowing how lessons are used.
      </li>
      <li>
        <B>Check my badge</B>: when you check a badge, we read the README of that profile or repository on GitHub. Your
        IP address only limits how many checks one visitor makes in a day, as a code that can no longer be traced back
        once the day is over; it is not stored. Basis: legitimate interests, in keeping the check from being misused.
      </li>
    </List>
  ),
};
