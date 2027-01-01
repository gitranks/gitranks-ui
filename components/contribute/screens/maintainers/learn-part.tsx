import { SMALL } from './section';

/** The part about Learn, under the four steps: where a Learn pull request's footer and "What that means" lead. */
export const LEARN_PART_ID = 'learn';

/** What a pull request made with Learn added to the four steps: the author's answers, and that nothing else differed. */
export function LearnPart() {
  const facts = [
    {
      title: 'The author answered questions first',
      text: 'On what was wrong and why the fix works. Until they were answered, the pull request could not be sent.',
    },
    {
      title: 'You can read their answers',
      text: '“How it was made”, at the end of the pull request, opens the explanation they read and what they answered.',
    },
  ];
  return (
    <section
      id={LEARN_PART_ID}
      aria-labelledby={`${LEARN_PART_ID}-title`}
      className="flex scroll-mt-6 flex-col gap-4 rounded-xl bg-muted/50 px-6 py-[22px]"
    >
      <div className="flex flex-col gap-1">
        <h3 id={`${LEARN_PART_ID}-title`} className="text-lg font-semibold tracking-tight">
          A pull request made with GitRanks Learn
        </h3>
        <p className="text-[15px] text-muted-foreground">
          Some pull requests were made with GitRanks Learn, where the author learned from the fix. They follow the same
          rules, with one step added before sending.
        </p>
      </div>
      <ul className="grid gap-x-8 gap-y-4 md:grid-cols-3">
        {facts.map(({ title, text }) => (
          <li key={title} className="flex min-w-0 flex-col gap-1">
            <strong className="text-[15px] font-semibold">{title}</strong>
            <span className={SMALL}>{text}</span>
          </li>
        ))}
        <li className="flex min-w-0 flex-col gap-1">
          <strong className="text-[15px] font-semibold">Your rules and our limits are the same</strong>
          <span className={SMALL}>GitRanks stays away from issues you keep for first-time contributors.</span>
        </li>
      </ul>
    </section>
  );
}
