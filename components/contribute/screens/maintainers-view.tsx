import type { ReactNode } from 'react';

import { Checklist, LimitTiles } from './maintainers/checks';
import { MaintainersFoot } from './maintainers/foot';
import { Hero } from './maintainers/hero';
import { LearnPart } from './maintainers/learn-part';
import { CARD, Dot, MUTED, Section, SMALL } from './maintainers/section';
import { BadgeCard, ConfigCard, ConfigFile } from './maintainers/work-with-us';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CONTACT_EMAIL } from '@/lib/legal';
import { cn } from '@/lib/utils';
import type { ContributeMaintainerFactsFieldsFragment } from '@/lib/workspace/graphql/maintainer.generated';
import { BADGE_EXAMPLE_REPO, liveKeysOf } from '@/lib/workspace/maintainers/maintainer-config';

const STEPS = [
  { title: 'An issue you want fixed', text: 'Open, nobody assigned, no PR yet, and your docs allow AI help.' },
  {
    title: 'An AI agent reads it and writes the fix',
    text: 'It reads the whole thread and your CONTRIBUTING, proves the bug with a failing test, then makes it pass.',
  },
  {
    title: 'The contributor says yes',
    text: 'Their agent shows them the change and asks, before anything reaches GitHub. With our hosted agent, they review it on GitRanks.',
  },
  {
    title: 'A pull request from their own account',
    text: 'It says which AI agent wrote it, unless your rules forbid such a line. Replies to your review are theirs: an agent may draft one, and they approve it first.',
  },
];

/** Where the pull requests come from, how many, and how to get none. */
const HOW_THEY_COME =
  'Pull requests found with GitRanks Contribute are opened by the contributor’s own agent, from their own GitHub account, after they said yes. Each one says so in its description, unless your rules forbid it. We stop handing out a project’s issues once about 10 such pull requests were opened there in 30 days. To get none, use the link in any of them or the form on this page.';

/** The page for maintainers: who we are not, how a PR is made, our limits, their say, and the way out. */
export function MaintainersScreen({
  facts,
  strip = null,
  badge = null,
  badgeRepo = BADGE_EXAMPLE_REPO,
  badgeMarkdown,
  foot = <MaintainersFoot card={null} />,
  repos,
  more = null,
}: {
  /** The numbers and keys Contribute enforces; null while the API does not answer them (the numbers are left out). */
  facts: ContributeMaintainerFactsFieldsFragment | null;
  /** The PR a footer link came from, above everything. */
  strip?: ReactNode;
  /** The badge's image. */
  badge?: ReactNode;
  /** The repo the badge's Markdown names: the visitor's, when a PR link names it. */
  badgeRepo?: string;
  /** The badge's Markdown and Copy, in place of `badgeRepo`'s: the page streams the footer link's repo into it. */
  badgeMarkdown?: ReactNode;
  /** The page's end: the question about the PR a footer link came from, or the note alone (`MaintainersFoot`). */
  foot?: ReactNode;
  /** "Your repos": the sign-in, or the visitor's repositories. */
  repos: ReactNode;
  /** The other pages about Contribute, at the foot: once it is launched. */
  more?: ReactNode;
}) {
  const liveNames = new Set(liveKeysOf(facts).map(({ key }) => key));
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-14 px-4 pt-6 pb-16 md:gap-[72px] md:pt-10">
      {strip}
      <Hero />
      <Section id="how-it-works" title="How every PR is made" text={HOW_THEY_COME}>
        <ol className="grid gap-4 md:grid-cols-4">
          {STEPS.map(({ title, text }, index) => (
            <li key={title} className="flex">
              <Card className={cn(CARD, 'flex-1 gap-2')}>
                <Dot>{index + 1}</Dot>
                <strong className="text-[15px] font-semibold">{title}</strong>
                <span className={SMALL}>{text}</span>
              </Card>
            </li>
          ))}
        </ol>
        <LearnPart />
      </Section>
      <Section
        id="checks"
        title="Our own checks and limits come first"
        text="Before your rules, before any code, and nobody can turn them off. A contributor’s own agent is told to work by them; with our hosted agent we check the change ourselves too."
      >
        {facts ? <LimitTiles facts={facts} /> : null}
        <div className="grid gap-4 md:grid-cols-3">
          <Checklist
            title="The issue"
            items={[
              'A maintainer agreed it should be fixed',
              'Nobody assigned, no open PR or claim',
              'Your CONTRIBUTING and AI policy allow it',
              liveNames.has('beginner_issues') && 'Good first issues stay with people if you say so',
            ]}
          />
          <Checklist
            title="What we ask of the change"
            items={[
              'A test fails before the fix and passes after',
              'Your tests and linters run before it’s sent',
              (liveNames.has('max_changed_lines') || liveNames.has('max_files')) &&
                'Stays under your line and file limits',
              'The model can say “no-go” and stop: it does, often',
            ]}
          />
          <Checklist
            title="The person"
            items={[
              'Says yes to every PR before it is opened',
              'Daily issue cap: GitRanks tier, plus PRs merged with us',
              'Issues taken and left unfinished slow them down',
              'We review abuse flags every day and suspend',
            ]}
          />
        </div>
      </Section>
      <Section
        id="work-with-us"
        title="Tell us how you’d like help"
        text="We read your preferences before every pick and every PR. Set them once; change them any time."
      >
        <div className="grid gap-4 md:grid-cols-3">
          <BadgeCard facts={facts} badge={badge} repo={badgeRepo} markdown={badgeMarkdown} />
          <ConfigCard facts={facts} />
          <Card className={CARD}>
            <Dot small>3</Dot>
            <strong className="text-base font-semibold">Help us get better</strong>
            <span className={SMALL}>
              A check we should add, a limit that’s wrong for your project, a rule we read wrong in your docs. We change
              the product from maintainers’ notes.
            </span>
            <div className={cn(MUTED, 'flex flex-col gap-1.5 p-3.5 text-[13px]')}>
              <span>“Please don’t touch our generated docs folder.”</span>
              <span>
                “Only issues labelled <span className="font-mono">help wanted</span>.”
              </span>
            </div>
            <Button asChild variant="outline" className="mt-auto min-h-11 self-start sm:min-h-10">
              <a href={`mailto:${CONTACT_EMAIL}`}>Write to {CONTACT_EMAIL}</a>
            </Button>
          </Card>
        </div>
      </Section>
      <Section
        id="opt-out"
        title="Rather we stay away? One step, at once"
        text="No questions asked. Open PRs stay as they are; close them if you like."
        className="border-t pt-10"
      >
        <div className="grid gap-4 md:grid-cols-3 md:has-[>[data-wide]]:grid-cols-2">
          <Card className={CARD}>
            <strong className="text-[15px] font-semibold">Add one line to the repo</strong>
            <ConfigFile lines={[{ key: 'contribute', value: 'off' }]} />
            <span className={SMALL}>We read it before every pick and every PR. Delete it to let us back in.</span>
          </Card>
          {repos}
          <Card className={CARD}>
            <strong className="text-[15px] font-semibold">Or just say so in your docs</strong>
            <span className={SMALL}>
              A clear “no AI contributions” in CONTRIBUTING.md or AI_POLICY.md keeps us out. We read AGENTS.md and
              CLAUDE.md too.
            </span>
          </Card>
        </div>
      </Section>
      {foot}
      {more}
    </main>
  );
}
