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
          us (we also receive it as a message). We use your email address only for the emails you ask for, such as the
          one telling you that a provider you asked to hear about is open, and each one lets you unsubscribe. To suggest
          issues, we also use what we know and work out from your public work, such as topics, languages and seniority
          (see <A href="#developers">Developers on GitRanks</A>).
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
          revoking it stops it at once. This sign-in asks GitHub for no access to your repositories. We keep what your
          agent sends us: its name and model; the programming languages of the project open in it; the issues it opens,
          starts, skips or gives back, with the reason; the GitHub username your computer uses and how it can push and
          open a pull request; before a pull request, the names of the changed files, how many lines changed in each,
          and the commands and tests it ran, with their results; the address of the pull request; what it did on a
          review or a failing check, as counts and a short note; your words when you answer a message from us; and the
          settings it changes for you, such as the email address and the emails you choose. It does not send us the code
          it writes. Our plugin before version 1.0 is the exception: for an issue taken with it, your agent sends us the
          change itself, and GitRanks opens the pull request once you approve it. Your agent and the AI it uses are
          yours; we receive only what your agent sends us. Until 11 November 2026, an agent could ask for the day&apos;s
          example issues without a token; to count how many of those later connected with one, we kept a keyed hash of
          its network address for 7 days, never the address itself.
        </li>
        <li>
          <B>GitHub access for pull requests</B>: your own agent opens pull requests with the GitHub access it has on
          your computer, and we ask you for none. The hosted agent, our plugin before version 1.0 and a fix on GitRanks
          Learn need it. If you allow it, GitHub gives us a token that can act for you on public repositories, including
          ones you can write to (GitHub&apos;s <B>public_repo</B> permission). We store it encrypted and use it to fork
          repositories, push branches, open pull requests, and post and resolve comments on them, as you approve or as
          your Contribute settings allow. Forks, commits, pull requests and comments are made under your GitHub account
          and are public on GitHub. We record the pull requests opened through Contribute, by us or by your own agent,
          and read their status, reviews, comments and checks from GitHub. You can revoke this access at any time in
          your GitHub settings, under Applications.
        </li>
        <li>
          <B>AI-assisted work</B>: pull requests Contribute opens for you say in their text that they were made with AI.
          We ask your own agent to say the same in the ones it opens, unless the repository forbids such a line. We mark
          both as AI-assisted in our data, and may show or weigh them apart from the rest of your work wherever we show
          or score it.
        </li>
        <li>
          <B>Public pages</B>: a pull request made through Contribute or Learn, opened by us or by your own agent, has a
          public page about how it was made. A pull request sent before 24 November 2026 can be hidden from its page. It
          shows your GitHub username, the agent&apos;s name, the times of each step, the agent&apos;s short summary of
          its work and our checks when we have them, your answers to its walkthrough when you choose to share them, and
          the usernames of maintainers who reviewed, merged or closed it on GitHub. It never shows your conversation
          with the agent, costs or prompts. Search engines may list it. It goes when the repository opts out or when you
          delete your Contribute data, and we may hide it. Basis: legitimate interests, in showing maintainers how a
          pull request sent to them was made.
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
          <B>Issues you take</B>: we keep a record of every request to take an issue, granted or refused: when you see
          one in full and it is held for you, when your agent takes or starts one, when you start one, or when the
          hosted agent picks one for you. It holds which issue, when, from which page or agent, why a request was
          refused, how it ended (for example started, given back with the reasons and note you gave, or expired),
          whether you or your agent said the issue was no longer open, and when its pull request was opened, merged or
          closed. We use it to count the full issues you can see in a day, for fair use (below) and to see how
          Contribute and Learn are used. We keep it for as long as GitRanks runs Contribute; when you delete your
          Contribute data, it stays without your username and account id. Which issues you were shown in full in your
          agent or on Contribute&apos;s pages, and when, we keep until you delete your Contribute data. Basis:
          legitimate interests, in keeping Contribute fair and knowing how it is used.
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
          settings, preferences, suggestions, which issues you were shown in full, runs and their history, drafted
          replies, agent connections and tokens and feedback, and your GitRanks Learn data (see{' '}
          <A href="#learn">GitRanks Learn</A>), and revokes the GitHub access. If GitHub can&apos;t be told, revoke the
          access in your GitHub settings. Removing your data from GitRanks (see{' '}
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
