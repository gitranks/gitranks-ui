import { TermsRulesLink } from '@/app/privacy/terms-rules-link';
import { A, B, type LegalSection, List, P } from '@/components/layout/legal-page';

export const CONTRIBUTE: LegalSection = {
  id: 'contribute',
  title: 'GitRanks Contribute',
  body: (
    <>
      <P>
        GitRanks Contribute suggests issues in public repositories and helps you work on them with an AI agent. The pull
        requests come from your GitHub account: your own agent opens them, or we do when you allow it. This section
        covers what it adds to the above. Basis: contract (Article 6(1)(b)), to provide what you ask for, unless stated
        otherwise.
      </P>
      <List>
        <li>
          <B>Your account and settings</B>: your GitHub username and account id, your email address if your sign-in
          shared it, your Contribute settings and preferences (such as languages, topics, the kinds and size of issues,
          and the repositories you choose or ignore), the providers you asked to hear about, and the feedback you send
          us (we also receive it as a message). We use your email address for the emails you ask for, such as the one
          telling you that a provider you asked to hear about is open, for the ones about your first issue and your pull
          requests, which you can turn off in Settings, to tell you when Contribute changes in a way that affects you,
          to check a new address with a code, and to write to you about fair use. Each one lets you unsubscribe, except
          the code and the messages about fair use. To suggest issues, we also use what we know and work out from your
          public work, such as topics, languages and seniority (see <A href="#developers">Developers on GitRanks</A>).
        </li>
        <li>
          <B>Your AI provider key</B>: if you connect one, we store it encrypted and show only its last four characters.
          We use it to check that it works and to run the agent on your behalf, at your cost. We also keep the ids of
          the organization and workspace it belongs to, the agent setup we create there, and what each run cost.
          Removing the key in Contribute&apos;s settings deletes it from GitRanks; delete it at your provider too.
        </li>
        <li>
          <B>Agent runs</B>: a run takes place in a sandbox at your AI provider, under your key. We send it the issue
          with its labels and comments (including their authors&apos; usernames), other pull requests and claims on it,
          the repository&apos;s contributing guidelines and pull request template, our notes on the repository and, on a
          follow-up, the review comments on your pull request. The sandbox reads the repository&apos;s public code. We
          keep what the run returns (such as the change, its summary, test results and drafted replies), our checks of
          it, its history and its cost. When a run ends, we ask the provider to delete it. Your provider&apos;s own
          terms and privacy policy apply to what it processes under your key.
        </li>
        <li>
          <B>Your own agent</B>: when your agent signs in with your GitHub account and you allow it, we keep the name
          its client gives itself, the address the sign-in returns it to, hashes of the tokens we give it (each access
          token lasts an hour, and a refresh token 30 days from its last use), and when it connected and was last used.
          Disconnecting it in Contribute&apos;s settings stops its tokens at once. If you create a personal token
          instead, we keep a hash of it, its last four characters, the name you give it and when it was last used;
          revoking it stops it at once. This sign-in asks GitHub for no access to your repositories. Until 11 November
          2026, an agent could ask for the day&apos;s example issues without a token; to count how many of those later
          connected with one, we kept a keyed hash of its network address for 7 days, never the address itself.
        </li>
        <li>
          <B>What your own agent sends us</B>: its name and version, and the version of our plugin&apos;s instructions
          it follows; the programming languages of the project open in it; when you start an issue or work on an open
          pull request, the GitHub username your computer uses; when you start an issue, how it can push and open a pull
          request; before a pull request, its title, the names of the changed files, how many lines changed in each, and
          the commands and tests it ran, with their results; the address of the pull request; your words when you answer
          a message from us; and the settings it changes for you, such as the email address and the emails you choose.
          We keep this, with two exceptions. We use the programming languages once, to choose an issue, and keep at most
          one of them: the one we picked your first issue by. Of the changed files we keep only how many files and lines
          changed, not their names. We keep it until you delete your Contribute data, and your answers to our messages
          for 180 days (see Fair use below). We use it to show you what is sent, to follow your pull requests, to help
          you with the next one in the same project, and, as counts of which tools were used on which days, to see how
          Contribute is used. It does not send us the code it writes. Your agent and the AI it uses are yours; we
          receive only what your agent sends us. Until version 1.0 of our plugin, your agent sent us the change itself,
          and GitRanks opened the pull request once you approved it; we keep those changes until you delete your
          Contribute data too.
        </li>
        <li>
          <B>When a pull request could not be sent, or a check could not run</B>: your agent sends us the step that was
          refused and the words of the refusal, or why the check could not run. These words can name a folder on your
          computer. We use them once, to show you what happened and what you can do, and do not store them. We count the
          refused step, without saying whose it was.
        </li>
        <li>
          <B>Work on your open pull requests</B>: when your agent deals with a review, a failing check or a conflict, it
          tells us what it dealt with and how it ended, how many commits and replies it sent, the last commit&apos;s id,
          and, for a check that fails for another reason, the check&apos;s name and a sentence on why. We use this so
          that you are not asked about the same thing twice, and keep it until you delete your Contribute data. A
          sentence on what it could not do is shown to you again and not stored. It does not send us the text of its
          replies or the code.
        </li>
        <li>
          <B>GitHub access for pull requests</B>: your own agent opens pull requests with the GitHub access it has on
          your computer, and we ask you for none. The hosted agent and an earlier fix on GitRanks Learn (one begun
          before version 1.0 of our plugin) need it, as does a change your agent sent us with our plugin before version
          1.0. If you allow it, GitHub gives us a token that can act for you on public repositories, including ones you
          can write to (GitHub&apos;s <B>public_repo</B> permission). We store it encrypted and use it to fork
          repositories, push branches, open pull requests, and post and resolve comments on them, as you approve or as
          your Contribute settings allow. Forks, commits, pull requests and comments are made under your GitHub account
          and are public on GitHub. We record the pull requests opened through Contribute, by us or by your own agent,
          and read their status, reviews, comments and checks from GitHub. You can revoke this access at any time in
          your GitHub settings, under Applications.
        </li>
        <li>
          <B>AI-assisted work</B>: pull requests Contribute opens for you say in their text that they were made with AI.
          We ask your own agent to say the same in the ones it opens. We mark both as AI-assisted in our data, and may
          show or weigh them apart from the rest of your work wherever we show or score it.
        </li>
        <li>
          <B>Public pages</B>: a pull request made through Contribute or Learn, opened by us or by your own agent, has a
          public page about how it was made. A pull request sent before 24 November 2026 can be hidden from its page. It
          shows your GitHub username, the agent&apos;s name, the times of each step, the agent&apos;s short summary of
          its work and our checks when we have them, for a fix on GitRanks Learn a link to your result unless you stop
          sharing it, and the usernames of maintainers who reviewed, merged or closed it on GitHub. It never shows your
          conversation with the agent, costs or prompts. Search engines may list it. It goes when the repository opts
          out or when you delete your Contribute data, and we may hide it. Basis: legitimate interests, in showing
          maintainers how a pull request sent to them was made.
        </li>
        <li>
          <B>The issues we suggest</B>: Contribute reads public issues, their comments and labels, and public repository
          files from GitHub, including the usernames of the people who wrote them. We send some of this to our AI
          providers to sort the issues. We keep it while it is public on GitHub and Contribute needs it. Basis:
          legitimate interests, in suggesting issues worth working on.
        </li>
        <li>
          <B>Maintainers</B>: the maintainers page has you sign in with GitHub to list the repositories you maintain and
          let you opt them out of Contribute. The token GitHub gives that sign-in is kept in your encrypted sign-in
          cookie and used for up to one hour, on that page only. When you opt a repository out, we keep your GitHub
          account id and username and when you did it, until the repository is opted back in. Basis: legitimate
          interests, in respecting maintainers&apos; choices.
        </li>
        <li>
          <B>Issues you were shown and skipped</B>: we keep which issues you were shown by name, on GitRanks or in your
          agent, when, and with what kind of tool; which ones you opened; and which ones you skipped or gave back, when,
          and the reason and note you gave. We use this so that we do not show you the same issue again, to answer when
          you name one from a list, and to choose better ones: what you start, skip and give back, and a project that
          did not want your pull request, change which issues you see first for up to 90 days. You can ask your agent to
          show skipped issues again. We keep these records until you delete your Contribute data.
        </li>
        <li>
          <B>Issues you take</B>: we keep a record of every request to take an issue, granted or refused: when you see
          one in full and it is held for you, when your agent takes or starts one, when you start one, or when the
          hosted agent picks one for you. It holds which issue, when, from which page or agent, why a request was
          refused, how it ended (for example started, given back with the reasons and note you gave, or expired),
          whether you or your agent said the issue was no longer open, and when its pull request was opened, merged or
          closed. We use it to count the full issues you can see in a day, for fair use (below) and to see how
          Contribute and Learn are used. We keep it for as long as GitRanks runs Contribute; when you delete your
          Contribute data, it stays without your username and account id. Basis: legitimate interests, in keeping
          Contribute fair and knowing how it is used.
        </li>
        <li>
          <B>Fair use</B>: a pull request for an issue you see on GitRanks goes through GitRanks: you start the issue
          here, and your own agent tells us about the pull request, or we open it (see the <TermsRulesLink />
          ). Once a day we compare the issues you saw in full or took with the pull requests you open, through GitRanks
          or outside it, including one opened from another GitHub account that your agent named, and count the issues
          you took against the pull requests you opened through GitRanks. We keep what we find: the days on which such
          an issue was fixed outside GitRanks, your counts of issues taken and pull requests opened, the issues you saw
          in full or took in the last 30 days, a lower limit or a closed access, and your requests to look again. We
          keep them for as long as GitRanks runs Contribute. Messages and your answers: 180 days after they were sent,
          longer while a lower limit or a closed access holds. What our earlier checks found is kept for up to 180 days
          after its last change. When you delete your Contribute data, all of it is deleted at once, and a lower limit
          or a closed access ends with it. Basis: legitimate interests, in keeping Contribute fair.
        </li>
        <li>
          <B>Deleting it</B>: in Settings, choose <B>Delete all data</B>. It stops runs under way, deletes your key,
          settings, preferences, suggestions, which issues you were shown, opened and skipped, what your agent sent us,
          runs and their history, drafted replies, agent connections and tokens and feedback, and your GitRanks Learn
          data (see <A href="#learn">GitRanks Learn</A>), and revokes the GitHub access. If GitHub can&apos;t be told,
          revoke the access in your GitHub settings. Removing your data from GitRanks (see{' '}
          <A href="#removal">Removing your data</A>) does the same. Forks, commits, pull requests and comments on GitHub
          stay there, as does your key at your AI provider, and so do the copies of your feedback we received as
          messages. We may keep records of the pull requests opened through Contribute and that they were AI-assisted. A
          maintainer&apos;s block on you and their feedback on your pull requests stay under your GitHub account id,
          never your username, for as long as the maintainer keeps them, so the block still holds. An account
          suspension, abuse reports about your account, and your fair-use standing, with our messages, your answers and
          your requests to look again, are deleted. A report about your GitHub username, made when it took an issue
          another account had seen first, stays until it has been reviewed and then for 180 days. Checks we made of
          other GitHub accounts stay for 30 days, without naming you. The record of the issues you asked to take stays,
          without your username and account id. Basis: legitimate interests, in keeping Contribute fair and safe.
        </li>
      </List>
    </>
  ),
};
