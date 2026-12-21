import { A, B, type LegalSection, P } from '@/components/layout/legal-page';

export const INTERVIEWS: LegalSection = {
  // Shown only once Interviews is open to everyone (`INTERVIEWS_OPEN_TO_EVERYONE`): see `Privacy` in `../page.tsx`.
  id: 'interviews',
  title: 'GitRanks Interviews',
  body: (
    <P>
      GitRanks Interviews sets out a company&apos;s interview rounds as an interview plan, with Learn lessons to prepare
      for them. For <B>My interviews</B>, we keep the interview plans you started and when, when you finished or stopped
      one and why you stopped it (if you said), and your latest &quot;This is wrong&quot; report on each fact, with its
      note. When you learn a lesson inside a plan, your progress in Learn also keeps which plan you learned it in. Your
      interview plans are not publicly visible. A report never shows your name. We keep all of this until you delete it:{' '}
      <B>Delete all data</B> in Settings and removing your data from GitRanks (see{' '}
      <A href="#removal">Removing your data</A>) delete it. Basis for your plans: contract (Article 6(1)(b)), to provide
      what you ask for. Basis for your reports: legitimate interests (Article 6(1)(f)), in keeping the facts correct.
    </P>
  ),
};
