import type { Metadata } from 'next';

import { privacyUpdated } from './privacy-updated';
import { TermsRulesLink } from './terms-rules-link';
import { A, B, LegalPage, type LegalSection, List, P } from '@/components/legal/legal-page';
import { INTERVIEWS_OPEN_TO_EVERYONE } from '@/lib/interviews/interviews-parts';
import { CONTACT_EMAIL, OPERATOR_ADDRESS, OPERATOR_NAME } from '@/lib/legal';
import { pageMetadata } from '@/lib/seo/page-metadata';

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
 */

const mail = <A href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</A>;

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

const sections: LegalSection[] = [
  {
    id: 'who',
    title: 'Who is responsible',
    body: (
      <>
        <P>
          GitRanks (gitranks.com) is run by {OPERATOR_NAME}, a sole trader in Ukraine, at {OPERATOR_ADDRESS}, the
          controller of the personal data described here. Contact for anything about your data: {mail}.
        </P>
        <P>
          This policy covers the GitRanks website, its badges and its posts on social networks. The GitRanks WhatsApp
          chatbot has <A href="/wa/privacy">its own privacy policy</A>.
        </P>
      </>
    ),
  },
  {
    id: 'developers',
    title: 'Developers on GitRanks',
    body: (
      <>
        <P>
          GitRanks ranks GitHub accounts by their public activity. This section is for the people behind those accounts,
          whether or not they use GitRanks. It is the information GDPR Article 14 requires.
        </P>
        <List>
          <li>
            <B>What we use</B>: what a GitHub account shows publicly. That includes the username, name, avatar, bio,
            company, location, website, the email address and social accounts shown on the profile, organizations,
            followers, public repositories and their stars, contributions to public repositories (commits, pull
            requests, lines changed), and stars given. We also use what we work out from these: the country, the
            languages, scores, ranks, tiers and how they change over time.
          </li>
          <li>
            <B>Sources</B>: GitHub, through its public API and public archives of GitHub activity.
          </li>
          <li>
            <B>Purpose and basis</B>: to publish rankings, profiles, badges and statistics about open-source work, and
            to post highlights about them on social networks. Basis: legitimate interests (Article 6(1)(f)). These are
            ours in running GitRanks, developers&apos; in having their public work recognised, and the public&apos;s in
            finding it.
          </li>
          <li>
            <B>Fair rankings</B>: we check for stars that look bought or exchanged. Where we find them, we may leave
            them out of an account&apos;s score and hold its rank until it is reviewed. Basis: legitimate interests, in
            rankings that can be trusted.
          </li>
          <li>
            <B>Automated ranking</B>: scores, ranks and tiers are computed automatically from public data. They have no
            legal or similarly significant effect on you.
          </li>
          <li>
            <B>Recipients</B>: everyone. Profiles, rankings and badges are public web pages that search engines index,
            and our posts on X, Bluesky and Mastodon may name an account and the social handles its profile links to.
            Also our service providers (see <A href="#recipients">Who receives data</A>).
          </li>
          <li>
            <B>Retention</B>: while the account is public on GitHub. An account GitHub no longer returns is removed
            after a while. You can have your data removed at any time (see <A href="#removal">Removing your data</A>).
          </li>
          <li>
            <B>Not informed directly</B>: GitRanks describes millions of public accounts. Writing to each would mean
            unsolicited email and a disproportionate effort (Article 14(5)(b)), so we publish this information here
            instead.
          </li>
        </List>
      </>
    ),
  },
  {
    id: 'accounts',
    title: 'Signing in',
    body: (
      <List>
        <li>
          <B>Sign in with GitHub</B>: we receive your GitHub username, account id, name, email address and avatar link.
          The basic sign-in lets us read your profile and email address when you sign in; we don&apos;t keep the access
          it grants, except briefly for the maintainers page (see <A href="#contribute">GitRanks Contribute</A>).
        </li>
        <li>
          <B>Sign in with your own token</B>: if you choose it, GitHub gives us a token that can act on your behalf. We
          use it only to read GitHub data for the refreshes you ask for, on your own GitHub limits. We keep the token
          until you remove your data. You can revoke it at any time in your GitHub settings, under Applications.
        </li>
        <li>
          <B>Refreshes</B>: when you ask for a refresh that needs a star on our repository, we check with GitHub at that
          moment whether you have starred it. We record the refreshes, star checks and repository updates you ask for,
          so the limits shown on the site can be applied.
        </li>
        <li>
          <B>Daily updates</B>: when you turn on daily updates of your profile, we record the repositories you pick and
          when you last visited GitRanks while signed in, since daily updates stay on for 7 days after your last visit.
          A profile on daily updates shows that its owner turned them on, which tells others the owner visited GitRanks
          in the last 7 days. Your picks are not shown to anyone.
        </li>
        <li>
          <B>Basis</B>: contract (Article 6(1)(b)), to provide what you ask for.
        </li>
      </List>
    ),
  },
  {
    id: 'contribute',
    title: 'GitRanks Contribute',
    body: (
      <>
        <P>
          GitRanks Contribute suggests issues in public repositories, helps you work on them with an AI agent and opens
          pull requests from your GitHub account. This section covers what it adds to the above. Basis: contract
          (Article 6(1)(b)), to provide what you ask for, unless stated otherwise.
        </P>
        <List>
          <li>
            <B>Your account and settings</B>: your GitHub username and account id, your email address if your sign-in
            shared it, your Contribute settings and preferences (such as languages, topics, the kinds and size of
            issues, and the repositories you choose or ignore), the providers you asked to hear about, and the feedback
            you send us (we also receive it as a message). We use your email address only for the emails you ask for,
            such as the one telling you that a provider you asked to hear about is open, and each one lets you
            unsubscribe. To suggest issues, we also use what we know and work out from your public work, such as topics,
            languages and seniority (see <A href="#developers">Developers on GitRanks</A>).
          </li>
          <li>
            <B>Your AI provider key</B>: if you connect one, we store it encrypted and show only its last four
            characters. We use it to check that it works and to run the agent on your behalf, at your cost. We also keep
            the ids of the organization and workspace it belongs to, the agent setup we create there, and what each run
            cost. Removing the key in Contribute&apos;s settings deletes it from GitRanks; delete it at your provider
            too.
          </li>
          <li>
            <B>Agent runs</B>: a run takes place in a sandbox at your AI provider, under your key. We send it the issue
            with its labels and comments (including their authors&apos; usernames), other pull requests and claims on
            it, the repository&apos;s contributing guidelines and pull request template, our notes on the repository
            and, on a follow-up, the review comments on your pull request. The sandbox reads the repository&apos;s
            public code. We keep what the run returns (such as the change, its summary, test results and drafted
            replies), our checks of it, its history and its cost. When a run ends, we ask the provider to delete it.
            Your provider&apos;s own terms and privacy policy apply to what it processes under your key.
          </li>
          <li>
            <B>Your own agent</B>: when your agent signs in with your GitHub account and you allow it, we keep the name
            its client gives itself, the address the sign-in returns it to, hashes of the tokens we give it (each access
            token lasts an hour, and a refresh token 30 days from its last use), and when it connected and was last
            used. Disconnecting it in Contribute&apos;s settings stops its tokens at once. If you create a personal
            token instead, we keep a hash of it, its last four characters, the name you give it and when it was last
            used; revoking it stops it at once. We keep what your agent sends us, such as the issues it takes, its
            changes, the build and test commands it reports, and its name and model. Your agent and the AI it uses are
            yours; we receive what your agent sends us. Until 11 November 2026, an agent could ask for the day&apos;s
            example issues without a token; to count how many of those later connected with one, we kept a keyed hash of
            its network address for 7 days, never the address itself.
          </li>
          <li>
            <B>GitHub access for pull requests</B>: if you allow it, GitHub gives us a token that can act for you on
            public repositories, including ones you can write to (GitHub&apos;s <B>public_repo</B> permission). We store
            it encrypted and use it to fork repositories, push branches, open pull requests, and post and resolve
            comments on them, as you approve or as your Contribute settings allow. Forks, commits, pull requests and
            comments are made under your GitHub account and are public on GitHub. We record the pull requests opened
            through Contribute and read their status, reviews, comments and checks from GitHub. You can revoke this
            access at any time in your GitHub settings, under Applications.
          </li>
          <li>
            <B>AI-assisted work</B>: pull requests Contribute opens for you say in their text that they were made with
            AI. We mark those, and pull requests your own agent opens for an issue it took through Contribute, as
            AI-assisted in our data, and may show or weigh them apart from the rest of your work wherever we show or
            score it.
          </li>
          <li>
            <B>Public pages</B>: a pull request Contribute or Learn opens for you has a public page about how it was
            made. A pull request sent before 24 November 2026 can be hidden from its page. It shows your GitHub
            username, the agent&apos;s name, the times of each step, the agent&apos;s short summary of its work, our
            checks, your answers to its walkthrough when you choose to share them, and the usernames of maintainers who
            reviewed, merged or closed it on GitHub. It never shows your conversation with the agent, costs or prompts.
            Search engines may list it. It goes when the repository opts out or when you delete your Contribute data,
            and we may hide it. Basis: legitimate interests, in showing maintainers how a pull request sent to them was
            made.
          </li>
          <li>
            <B>The issues we suggest</B>: Contribute reads public issues, their comments and labels, and public
            repository files from GitHub, including the usernames of the people who wrote them. We send some of this to
            our AI providers to sort the issues. We keep it while it is public on GitHub and Contribute needs it. Basis:
            legitimate interests, in suggesting issues worth working on.
          </li>
          <li>
            <B>Maintainers</B>: the maintainers page has you sign in with GitHub to list the repositories you maintain
            and let you opt them out of Contribute. The token GitHub gives that sign-in is kept in your encrypted
            sign-in cookie and used for up to one hour, on that page only. When you opt a repository out, we keep your
            GitHub account id and username and when you did it, until the repository is opted back in. Basis: legitimate
            interests, in respecting maintainers&apos; choices.
          </li>
          <li>
            <B>Issues you take</B>: we keep a record of every request to take an issue, granted or refused: when you see
            one in full on GitRanks, when your agent takes one, when you start one, or when the hosted agent picks one
            for you. It holds which issue, when, from which page or agent, why a request was refused, how it ended (for
            example started, given back with the reasons and note you gave, or expired), whether you or your agent said
            the issue was no longer open, and when its pull request was opened, merged or closed. We use it to count the
            full issues you can see in a day, for fair use (below) and to see how Contribute and Learn are used. We keep
            it for as long as GitRanks runs Contribute; when you delete your Contribute data, it stays without your
            username and account id. Basis: legitimate interests, in keeping Contribute fair and knowing how it is used.
          </li>
          <li>
            <B>Fair use</B>: pull requests for issues you take on GitRanks go through GitRanks (see the{' '}
            <TermsRulesLink />
            ). Once a day we compare the issues you took with the pull requests you open, on GitRanks or outside it, and
            count the issues you took against the pull requests you opened through GitRanks. We keep what we find: the
            days on which an issue you took here was fixed outside GitRanks, your counts of issues taken and pull
            requests opened, the issues you took in the last 30 days, a lower limit or a closed access, and your
            requests to look again. We keep them for as long as GitRanks runs Contribute. Messages and your answers: 180
            days after they were sent, longer while a lower limit or a closed access holds. When you delete your
            Contribute data, your requests to look again and your written answers to our messages are deleted at once;
            the rest stays under your GitHub account id, never your username, until it would have ended anyway, so that
            deleting resets nothing. What our earlier checks found is kept for up to 180 days after its last change.
            Basis: legitimate interests, in keeping Contribute fair.
          </li>
          <li>
            <B>Deleting it</B>: in Settings, choose <B>Delete all data</B>. It stops runs under way, deletes your key,
            settings, preferences, suggestions, runs and their history, drafted replies, agent connections and tokens
            and feedback, and your GitRanks Learn data (see <A href="#learn">GitRanks Learn</A>), and revokes the GitHub
            access. If GitHub can&apos;t be told, revoke the access in your GitHub settings. Removing your data from
            GitRanks (see <A href="#removal">Removing your data</A>) does the same. Forks, commits, pull requests and
            comments on GitHub stay there, as does your key at your AI provider, and so do the copies of your feedback
            we received as messages. We may keep records of the pull requests opened through Contribute and that they
            were AI-assisted. We also keep the records we need to stop abuse of Contribute. Four of them keep your
            GitHub account id, never your username: a maintainer&apos;s block on you and their feedback on your pull
            requests, for as long as the maintainer keeps them, so the block still holds; an account suspension, for 180
            days after you delete; an abuse report about your account, until it has been reviewed and then for 180 days;
            and your fair-use standing, with the messages we sent you about it, until it would have ended anyway (see{' '}
            <B>Fair use</B> above). Your requests to look again and your written answers to our fair-use messages are
            deleted. Checks we made of other GitHub accounts stay for 30 days, without naming you. The record of the
            issues you asked to take stays, without your username and account id. Basis: legitimate interests, in
            keeping Contribute fair and safe.
          </li>
        </List>
      </>
    ),
  },
  {
    id: 'learn',
    title: 'GitRanks Learn',
    body: (
      <>
        <P>
          GitRanks Learn is a way of working with Contribute: your agent fixes an issue and writes a short lesson on its
          fix, you take the lesson on GitRanks, and the pull request can be approved after you pass it. This section
          covers what it adds to <A href="#contribute">GitRanks Contribute</A>. Basis: contract (Article 6(1)(b)), to
          provide what you ask for, unless stated otherwise.
        </P>
        <List>
          <li>
            <B>Your Learn profile</B>: your goal (a language, a project or a domain, which you name), a level per
            language (we suggest them from the languages GitRanks ranks you in, and you correct them) and what lessons
            should focus on. Your agent receives it with each issue, to write the lesson for you.
          </li>
          <li>
            <B>Lessons</B>: what your agent sends us for a lesson (its steps, text, diagrams, code and questions), with
            your GitHub username and id and the agent and model that wrote it. We check each lesson with AI before you
            see it, so we send it, with the change and the issue&apos;s address, to our AI providers.
          </li>
          <li>
            <B>Taking a lesson</B>: your answers, tries, how each step went, when you started and passed, how long it
            took, your rating, and your likes, dislikes and reports on questions. We also record events as you go (steps
            shown, questions answered, hints shown, copying a step for your agent) to see which lessons and questions
            work and to improve them. Basis for the events: legitimate interests, in lessons that teach. Reports from
            two people close a lesson&apos;s page until a person reads them; we are told by a notification. We may also
            hide a lesson ourselves, for example after abuse or a legal request.
          </li>
          <li>
            <B>What becomes public</B>: when GitRanks opens a lesson&apos;s pull request, the lesson becomes public
            under your GitHub username, with the issue, the pull request, the agent that wrote it, and the goal and
            level it was written for. So does your result: how each step went, when you passed and how long it took, and
            the questions you were asked with their right answers, never the options you got wrong. Its form for
            machines also gives your GitHub account id. Anyone can read them, search engines may list them, and the pull
            request links to its public page, where your answers can be read. Your public results also count on the
            Skills page of your GitRanks profile (lessons, the topics they cover, days active, and the Learn pull
            requests that were merged), and in the image a link to that page shows when it is posted. You can hide your
            Skills page from the page itself; search engines may list it once it shows 5 lessons or a merged fix. If you
            take someone else&apos;s lesson, your result stays private unless you share it.
          </li>
          <li>
            <B>Said it helped</B>: on the maintainers page, anyone signed in with GitHub can say that a pull request
            made with Contribute or Learn helped. We store their GitHub username, id and account creation date, their
            role on the repository (read from GitHub with their sign-in), what they picked and wrote, whether we may
            quote it, and when they sent it. Notes from the repository&apos;s maintainers and collaborators may show
            their username on the pull request&apos;s public page; others are counted and never named. The pull
            request&apos;s author can hide a note from their page. Basis: legitimate interests, in showing what
            maintainers think of a pull request.
          </li>
          <li>
            <B>Who is shown Learn</B>: to decide whether to show a signed-in person a block about Learn, we use what we
            already know from their public work (a language they started recently, how old the account is, their tier,
            whether their profile says they study) and whether they gave an issue back as too big. We record when you
            close the block. Basis: legitimate interests, in telling likely learners about Learn.
          </li>
          <li>
            <B>Taking a lesson down</B>: your lesson and every result on it stop being public. We keep them privately
            for our own numbers until you delete your data.
          </li>
          <li>
            <B>Deleting it</B>: <B>Delete all data</B> in Settings and removing your data from GitRanks also delete your
            Learn profile, the lessons you wrote with every result, event and report on them (other people&apos;s
            results on them included), your own results, answers, events and reports on other lessons, and any reactions
            left before 24 November 2026 by you or on your results. Pull requests and their links stay on GitHub.
          </li>
        </List>
      </>
    ),
  },
  {
    // Shown only once Interviews is open to everyone (`INTERVIEWS_OPEN_TO_EVERYONE`): see `Privacy` below.
    id: 'interviews',
    title: 'GitRanks Interviews',
    body: (
      <P>
        GitRanks Interviews sets out a company&apos;s interview rounds as an interview plan, with Learn lessons to
        prepare for them. For <B>My interviews</B>, we keep the interview plans you started and when, when you finished
        or stopped one and why you stopped it (if you said), and your latest &quot;This is wrong&quot; report on each
        fact, with its note. When you learn a lesson inside a plan, your progress in Learn also keeps which plan you
        learned it in. Your interview plans are not publicly visible. A report never shows your name. We keep all of
        this until you delete it: <B>Delete all data</B> in Settings and removing your data from GitRanks (see{' '}
        <A href="#removal">Removing your data</A>) delete it. Basis for your plans: contract (Article 6(1)(b)), to
        provide what you ask for. Basis for your reports: legitimate interests (Article 6(1)(f)), in keeping the facts
        correct.
      </P>
    ),
  },
  {
    id: 'following',
    title: 'Following a package',
    body: (
      <>
        <P>
          When you follow a package, we store where to send its updates (your email address, or the Telegram or WhatsApp
          chat you follow it from), the packages you follow and which updates you asked for about each one. Following by
          email needs a GitHub sign-in, and we use only the email address GitHub has verified for your account. We use
          what you gave us only to send the updates you asked for; every email lets you unfollow, and so does the chat.
          A follow you unfollow is deleted 7 days later (until then you can undo it), and an email address is deleted
          once it follows nothing. Basis: contract (Article 6(1)(b)), to provide what you ask for.
        </P>
        <P>
          An email address you follow with, and a chat you choose to link, are tied to your GitRanks account, so you can
          see and manage those follows when signed in.
        </P>
        <P>
          When we feature an open-source project, we may write to its maintainer at the email address their public
          GitHub profile shows: one email before the feature and one after it. We use the address for nothing else. We
          delete it 30 days after the second email, or 7 days after the maintainer opts out (the days let them undo it).
          Basis: legitimate interests, in telling maintainers before we feature their project and letting them say no.
        </P>
      </>
    ),
  },
  {
    id: 'visitors',
    title: 'Visiting the site',
    body: (
      <List>
        <li>
          <B>Technical data</B>: IP address, browser and server logs, used for security, rate limits and to keep the
          site running. Basis: legitimate interests.
        </li>
        <li>
          <B>Analytics</B>: Google Analytics counts visits and how pages are used, with cookies (see{' '}
          <A href="#cookies">Cookies</A>). Basis: legitimate interests, in knowing how the site is used.
        </li>
        <li>
          <B>Links in our posts</B>: when you open GitRanks from a link in one of our social posts, we count the click
          with your IP address, browser and the page you came from. Basis: legitimate interests, in knowing which posts
          work.
        </li>
        <li>
          <B>Ways into Contribute</B>: when you follow a link to GitRanks Contribute on our site, or a visit starts on
          one of its pages, we count it with the page, which link it was (and the profile, on a profile page), whether
          you were signed in, the campaign tags in the address and the site you came from, and whether you then
          connected a key or an agent (counted with the first site or campaign that brought you in the last 30 days).
          Your IP address and browser only tell one day&apos;s visitors apart, as a code that can no longer be traced
          back once the day is over; neither is stored. On your own profile, the profile is not kept. Basis: legitimate
          interests, in knowing which pages bring people to Contribute.
        </li>
        <li>
          <B>Learn pages</B>: when a Learn page is opened or a block about Learn is shown, clicked or closed, we count
          it with the page, the lesson, and whether you were signed in; your IP address and browser are used as above
          and not stored. Basis: legitimate interests, in knowing how lessons are used.
        </li>
        <li>
          <B>Check my badge</B>: when you check a badge, we read the README of that profile or repository on GitHub.
          Your IP address only limits how many checks one visitor makes in a day, as a code that can no longer be traced
          back once the day is over; it is not stored. Basis: legitimate interests, in keeping the check from being
          misused.
        </li>
      </List>
    ),
  },
  {
    id: 'ai',
    title: 'AI',
    body: (
      <P>
        Some of our posts are drafted with AI from public rankings and statistics. To draft them, we send those public
        data, including account names, to our AI providers. AI output can be wrong.
      </P>
    ),
  },
  {
    id: 'recipients',
    title: 'Who receives data',
    body: (
      <List>
        <li>The public, for profiles, rankings, badges and posts, as described above.</li>
        <li>
          Service providers that process data for us. These currently include Cloudflare (network, security, email
          routing), Hetzner (hosting), Google (analytics, and sending our emails), Telegram (notifications to us) and
          our AI providers.
        </li>
        <li>GitHub, when we read public data and check stars, and when Contribute acts for you.</li>
        <li>
          The AI provider whose key you connect to Contribute (currently Anthropic), under your own account with it.
        </li>
        <li>Our professional advisers, and authorities where the law requires.</li>
        <li>Someone who takes over GitRanks, if the business is transferred.</li>
      </List>
    ),
  },
  {
    id: 'transfers',
    title: 'International transfers',
    body: (
      <P>
        Our servers are in the EU (Finland), and GitRanks is run from Ukraine. Some providers are in the United States.
        For them we rely on the EU-US Data Privacy Framework (and its UK extension) where the provider is certified, and
        otherwise on standard contractual clauses. Write to {mail} for a copy. Contribute sends data to the AI provider
        you connect, which may be outside the EU, at your request and under your own agreement with it.
      </P>
    ),
  },
  {
    id: 'retention',
    title: 'How long we keep it',
    body: (
      <List>
        <li>
          Developer data: as described under <A href="#developers">Developers on GitRanks</A>.
        </li>
        <li>
          Sign-in data, tokens and refresh records: until you remove your data. Sign-in sessions last until they expire
          or you sign out.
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
          Analytics: as set in our Google Analytics settings. Clicks on links in our posts: until the statistics about
          those posts no longer need them. Ways into Contribute and Learn pages: six months.
        </li>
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
  },
  {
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
            counts of visits to pages that name your account (your profile, or your result on a lesson), until they
            expire after six months;
          </li>
          <li>
            records for stopping abuse of Contribute (those about you keep your GitHub account id, never your username),
            for the periods given under <A href="#contribute">GitRanks Contribute</A>
            {';'}
          </li>
          <li>the record of the issues you asked to take, without your username and account id;</li>
          <li>the copies of your Contribute feedback we received as messages;</li>
          <li>backups, until they are rotated out.</li>
        </List>
        <P>
          Posts we already published on social networks stay there. Ask us and we&apos;ll delete ours, where the network
          allows it. A removal covers GitRanks only.
        </P>
      </>
    ),
  },
  {
    id: 'rights',
    title: 'Your rights',
    body: (
      <>
        <P>
          Under the GDPR, the UK GDPR and Ukrainian law, you can ask for access to your data and a copy of it, and for
          its correction, deletion, restriction or portability.
        </P>
        <P>
          <B>Right to object.</B> Where we rely on legitimate interests, you can object at any time on grounds relating
          to your situation. To object to being ranked, have your data removed as described above.
        </P>
        <P>
          For anything else, write to {mail}. We reply within the time the law requires and may ask you to confirm that
          the account is yours. You can also complain to a data protection authority: in the EU, where you live or work
          or where the alleged infringement took place; in the UK, the ICO; in Ukraine, the Ukrainian Parliament
          Commissioner for Human Rights.
        </P>
      </>
    ),
  },
  {
    id: 'cookies',
    title: 'Cookies',
    body: (
      <List>
        <li>
          <B>Needed for the site</B>: the sign-in session, a cookie that tells the page you&apos;re signed in,
          short-lived security cookies during sign-in, and Cloudflare&apos;s security cookies.
        </li>
        <li>
          <B>Seeing an issue in full</B>: when you press &quot;See the full issue&quot; before you sign in, one cookie,
          for 10 minutes, carries the press through the GitHub sign-in, so the issue shows in full when you return.
        </li>
        <li>
          <B>Preferences</B>: one cookie, gr_last_bar, that keeps which bar you saw last, Learn&apos;s or
          Contribute&apos;s, so Settings opens with the same one. It lasts a year and is renewed on each page that shows
          either bar.
        </li>
        <li>
          <B>Analytics</B>: Google Analytics cookies, which tell repeat visits apart.
        </li>
        <li>
          <B>In your browser only</B>: your theme, which post links have already been counted in this tab and, for
          Contribute, a few details for the open tab, such as a step to finish after you grant GitHub access, how the
          tab&apos;s visit began, and the last link to Contribute you followed and the first site or campaign that
          brought you (for 30 days, to count a connect).
        </li>
      </List>
    ),
  },
  {
    id: 'age',
    title: 'Age',
    body: <P>Signing in to GitRanks is only for people aged 16 and over.</P>,
  },
  {
    id: 'changes',
    title: 'Changes',
    body: (
      <P>
        We may update this policy by posting a new version here with a new date. Where the law requires, we&apos;ll tell
        you.
      </P>
    ),
  },
];

export default function Privacy() {
  // Interviews' section waits until Interviews is open to everyone; the page stays today's, byte for byte, till then.
  const shown = INTERVIEWS_OPEN_TO_EVERYONE ? sections : sections.filter((section) => section.id !== 'interviews');
  return <LegalPage title="Privacy policy" sections={shown} updated={privacyUpdated(INTERVIEWS_OPEN_TO_EVERYONE)} />;
}
