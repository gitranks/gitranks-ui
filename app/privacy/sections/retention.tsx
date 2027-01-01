import { GOOGLE_ANALYTICS_UNTIL } from '../privacy-updated';
import { A, type LegalSection, List } from '@/components/layout/legal-page';
import { visitReportsOn } from '@/lib/env.public';
import { INTERVIEWS_OPEN_TO_EVERYONE } from '@/lib/interviews/interviews-parts';

/** "How long we keep it": the Interviews line, drawn only once Interviews is open to everyone. */
function InterviewsKept() {
  if (!INTERVIEWS_OPEN_TO_EVERYONE) return null;
  return (
    <li>
      Interviews data: your interview plans and your &quot;This is wrong&quot; reports, until you delete them or remove
      your data (see <A href="#interviews">GitRanks Interviews</A>).
    </li>
  );
}

/** The clicks on our posts, while the site is built without the visit reports that take their place. */
const PostClicks = () =>
  !visitReportsOn('visits') &&
  'Clicks on links in our posts: until the statistics about those posts no longer need them. ';

const VisitRecords = () =>
  visitReportsOn('visits') && (
    <li>
      Records of visits from our posts, badges and other sites: your IP address for 90 days, and not at all when your
      browser sends a privacy signal. The rest has no end date: the country of the address, the browser, the page, the
      site you came from, the campaign, the time, and a code that told that day&apos;s visitors apart, which can&apos;t
      be traced back once its key is gone, after two days. You can have your IP address removed sooner (see{' '}
      <A href="#removal">Removing your data</A>).
    </li>
  );

const OutcomeCounts = () =>
  visitReportsOn('actions') && (
    <li>
      Counts of sign-ups and of agents, keys and badges added: we have set no end date. We don&apos;t add whose they
      are.
    </li>
  );

export const RETENTION: LegalSection = {
  id: 'retention',
  title: 'How long we keep it',
  body: (
    <List>
      <li>
        Developer data: as described under <A href="#developers">Developers on GitRanks</A>.
      </li>
      <li>
        Sign-in data, tokens and refresh records: until you remove your data. Sign-in sessions last until they expire or
        you sign out.
      </li>
      <li>
        Package follows: until you unfollow, as described under <A href="#following">Following a package</A>.
      </li>
      <li>
        Contribute data: what you give or create there, until you delete it or remove your data; other Contribute data
        as described under <A href="#contribute">GitRanks Contribute</A>.
      </li>
      <li>
        Learn data: until you delete it or remove your data, a lesson you took down included (see{' '}
        <A href="#learn">GitRanks Learn</A>).
      </li>
      <InterviewsKept />
      <li>Logs and security data: deleted automatically after a fixed rotation period.</li>
      <li>
        Page counts in Cloudflare Web Analytics: for as long as Cloudflare shows them to us. What Google Analytics
        collected until {GOOGLE_ANALYTICS_UNTIL}: as set in our settings there. <PostClicks />
        Ways into Contribute and Learn pages: six months.
      </li>
      <VisitRecords />
      <OutcomeCounts />
      <li>
        Backups: deleted automatically at the end of a fixed rotation. Removed data leaves the backups when the last
        backup holding it is deleted.
      </li>
      <li>Removal records: a one-way hash, for as long as GitRanks runs (see below).</li>
      <li>
        Data the law makes us keep, for the period it sets; data needed for a legal claim, until it is settled or
        time-barred.
      </li>
    </List>
  ),
};
