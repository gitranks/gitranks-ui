import { A, B, type LegalSection, List, P } from '@/components/layout/legal-page';

export const LEARN: LegalSection = {
  id: 'learn',
  title: 'GitRanks Learn',
  body: (
    <>
      <P>
        GitRanks Learn gives you short lessons, and issues to use them on. In an earlier fix on GitRanks Learn (one
        begun before version 1.0 of our plugin), your agent also writes a short lesson on its fix, you take the lesson
        on GitRanks, and the pull request can be approved after you pass it. This section covers what Learn adds to{' '}
        <A href="#contribute">GitRanks Contribute</A>. Basis: contract (Article 6(1)(b)), to provide what you ask for,
        unless stated otherwise.
      </P>
      <List>
        <li>
          <B>Your Learn profile</B>: your main language, other languages and how much you have programmed. We suggest
          them from your public GitHub profile, and use the suggestion until you change it. We use them to choose the
          examples, courses and issues we show you, and the language a GitRanks Build project starts in. An earlier
          setup also asked for a goal and what lessons should focus on, and a lesson written then keeps the goal it was
          written for. In an earlier fix on GitRanks Learn, your agent received your level, and at first your goal and
          focus too, to write the lesson for you.
        </li>
        <li>
          <B>Lessons</B>: what your agent sends us for a lesson (its steps, text, diagrams, code and questions), with
          your GitHub username and id and the agent and model that wrote it. We check each lesson with AI before you see
          it, so we send it, with the change and the issue&apos;s address, to our AI providers.
        </li>
        <li>
          <B>Taking a lesson</B>: your answers, tries, how each step went, when you started and passed, how long it
          took, your rating, and your likes, dislikes and reports on questions. We also record events as you go (steps
          shown, questions answered, hints shown, copying a step for your agent) to see which lessons and questions work
          and to improve them. Basis for the events: legitimate interests, in lessons that teach. Reports from two
          people close a lesson&apos;s page until a person reads them; we are told by a notification. We may also hide a
          lesson ourselves, for example after abuse or a legal request.
        </li>
        <li>
          <B>What becomes public</B>: when GitRanks opens a lesson&apos;s pull request, the lesson becomes public under
          your GitHub username, with the issue, the pull request, the agent that wrote it, and its questions with every
          option, the right answers and why. Your result becomes public with it: the day you passed and how many tries
          each question took, never what you picked. Anyone can read both, and the pull request links to your result.
          Search engines may list the lesson; we ask them not to list your result. You can stop sharing your result on
          its page; the pull request&apos;s page still says that you passed, and when. If you take someone else&apos;s
          lesson, your result is private: we show only how many people passed it, without names, and the day counts as
          an active day on your Skills page.
        </li>
        <li>
          <B>Your Skills page</B>: your GitRanks profile gets a Skills page that anyone can see once you learn a lesson
          of a course, a pull request you made through GitRanks is open or merged, or you finish a GitRanks Build
          project. It shows the lessons you learned in each course, how well, and when you finished a course; your open
          and merged pull requests in public repositories, with their languages; the projects you built and when; the
          month you started; and a few numbers, such as your days active, how many people said that a fix of yours
          helped, and the agents you used most. Interview courses are not shown. Your profile, and the image of a posted
          link, show up to three of these numbers. You can hide the page, on the page itself or in Settings, and the
          numbers with it. Search engines may list it once it shows 5 lessons, a merged fix or a built project.
        </li>
        <li>
          <B>Said it helped</B>: on the maintainers page, anyone signed in with GitHub can say that a pull request made
          with Contribute or Learn helped. We store their GitHub username, id and account creation date, their role on
          the repository (read from GitHub with their sign-in), what they picked and wrote, whether we may quote it, and
          when they sent it. Notes from the repository&apos;s maintainers and collaborators may show their username on
          the pull request&apos;s public page; others are counted and never named. The pull request&apos;s author can
          hide a note from their page. Basis: legitimate interests, in showing what maintainers think of a pull request.
        </li>
        <li>
          <B>Who is shown Learn</B>: to decide whether to show a signed-in person a block about Learn, we use what we
          already know from their public work (a language they started recently, how old the account is, their tier,
          whether their profile says they study) and whether they gave an issue back as too big. We record when you
          close the block. Basis: legitimate interests, in telling likely learners about Learn.
        </li>
        <li>
          <B>Taking a lesson down</B>: your lesson and every result on it stop being public. We keep them privately for
          our own numbers until you delete your data.
        </li>
        <li>
          <B>Deleting it</B>: <B>Delete all data</B> in Settings and removing your data from GitRanks also delete your
          Learn profile, the lessons you wrote with every result, event and report on them (other people&apos;s results
          on them included), your own results, answers, events and reports on other lessons, and any reactions left
          before 24 November 2026 by you or on your results. Pull requests and their links stay on GitHub.
        </li>
      </List>
    </>
  ),
};
