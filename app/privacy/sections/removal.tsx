import { mail } from './mail';
import { A, B, type LegalSection, List, P } from '@/components/layout/legal-page';
import { visitReportsOn } from '@/lib/env.public';
import { INTERVIEWS_OPEN_TO_EVERYONE } from '@/lib/interviews/interviews-parts';

/**
 * "Removing your data": what a removal deletes, the Interviews data named once Interviews is open to everyone. Read at
 * render time, so the page follows the switch.
 */
function RemovalDeletes() {
  return (
    <>
      A removal deletes your profile, your ranks and their history, the repositories you own, and your place in
      rankings, contributor tables and our posts on GitRanks. It also deletes your sign-in, your token, your refresh
      records, your Contribute data (see <A href="#contribute">GitRanks Contribute</A>)
      {INTERVIEWS_OPEN_TO_EVERYONE ? (
        <>
          , your Learn data (see <A href="#learn">GitRanks Learn</A>) and your Interviews data: your interview plans and
          your &quot;This is wrong&quot; reports (see <A href="#interviews">GitRanks Interviews</A>).
        </>
      ) : (
        <>
          {' '}
          and your Learn data (see <A href="#learn">GitRanks Learn</A>).
        </>
      )}{' '}
      Your badges stop working. A removal can&apos;t be undone, and GitRanks won&apos;t list your account again, even if
      you sign in. To be listed again, write to us.
    </>
  );
}

/** The visit records a removal keeps, only while the site is built to report visits. */
const VisitRecordsKept = () =>
  visitReportsOn('visits') && (
    <li>
      records of visits from our posts, badges and other sites to a page that names your account, such as your profile:
      they name the page, not who opened it, and have no end date;
    </li>
  );

/** How to have the address in them removed, with them. */
const VisitAddressNote = () =>
  visitReportsOn('visits') && (
    <P>
      The records of <A href="#visitors">visits from our posts, badges and other sites</A> don&apos;t say whose visit it
      was, so a removal can&apos;t find yours. The IP address in them goes after 90 days. To have yours removed sooner,
      write to {mail} and name the address. The rest of the record stays.
    </P>
  );

export const REMOVAL: LegalSection = {
  id: 'removal',
  title: 'Removing your data',
  body: (
    <>
      <P>You can have GitRanks remove its data about your GitHub account in either of two ways:</P>
      <List>
        <li>
          <B>Signed in</B>: open your profile, go to the <B>Privacy</B> tab and choose <B>Remove my data</B>. Only the
          signed-in owner of the account can do this.
        </li>
        <li>
          <B>By email</B>: write to {mail} from the email address your GitHub profile shows publicly, and include your
          GitHub username. We remove the data once we&apos;ve confirmed the request comes from that address. If your
          GitHub email is hidden, sign in and use the Privacy tab instead.
        </li>
      </List>
      <P>
        <RemovalDeletes />
      </P>
      <P>We keep only:</P>
      <List>
        <li>a one-way hash of your GitHub account id and username, so nothing adds your account back;</li>
        <li>
          records against fake stars on other accounts that name your account, for as long as fair rankings need them;
        </li>
        <li>
          records of pull requests opened through Contribute and whether they were AI-assisted, and any repository
          opt-out you made as a maintainer, until it is lifted;
        </li>
        <li>
          counts of visits to pages that name your account (your profile, or your result on a lesson), until they expire
          after six months;
        </li>
        <VisitRecordsKept />
        <li>
          a maintainer&apos;s block on you and their feedback on your pull requests, under your GitHub account id and
          never your username, for as long as the maintainer keeps them;
        </li>
        <li>
          a report about your GitHub username for stopping abuse of Contribute, for the period given under{' '}
          <A href="#contribute">GitRanks Contribute</A>
          {';'}
        </li>
        <li>the record of the issues you asked to take, without your username and account id;</li>
        <li>the copies of your Contribute feedback we received as messages;</li>
        <li>
          our own copies of posts that named you, in the system that sends them to social networks: the text, the links,
          the numbers and the dates;
        </li>
        <li>backups, until they are rotated out.</li>
      </List>
      <VisitAddressNote />
      <P>
        Posts we already published on social networks stay there. Ask us and we&apos;ll delete ours, where the network
        allows it. A removal covers GitRanks only.
      </P>
    </>
  ),
};
