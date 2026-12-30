import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from './site';
import { agentSetupLineOf } from '@/lib/contribute/mcp-docs';
import { FINDINGS_FEED_PATH, FINDINGS_INDEX_PATH, findingsTextPath } from '@/lib/findings/paths';
import type { InterviewsHomeFieldsFragment } from '@/lib/interviews/graphql/public.generated';
import { interviewsLlmsLinesOf } from '@/lib/interviews/llms-lines';
import type { LearnCourseCard } from '@/lib/learn/course';
import { isProjectCourse, PROJECT_SECTION } from '@/lib/learn/courses-sections';
import { LEARN_MAINTAINERS_PATH, LEARN_PATH } from '@/lib/learn/learn-path';
import { LEARN_COURSES_MARKDOWN_PATH, LEARN_COURSES_PATH, LEARN_LANDING_MARKDOWN_PATH } from '@/lib/learn/paths';
import { courseMarkdownHrefOf } from '@/lib/learn/project-paths';
import { packageRankingPath } from '@/lib/packages/package-paths';
import {
  downloadsUnitOf,
  isDownloadsPending,
  REGISTRY_IDS,
  type RegistryId,
  registryOf,
} from '@/lib/packages/registries';
import { linkSafeLine } from '@/lib/text/words';
import { CONTINUE_PATH, CONTRIBUTE_LANDING_MARKDOWN_PATH } from '@/lib/workspace/paths';

/**
 * A registry's lines in the packages section: its rankings (by downloads in each calendar month; by dependents alone where it
 * publishes no download counts, or its first count is not read yet: then nothing is said of downloads), the address
 * of a package's page, with the form of its name there (`{groupId}/{artifactId}`) and its spelling where the registry
 * takes several as one, and of its facts.
 */
function registryPackageLines(registry: RegistryId, url: (path: string) => string): string[] {
  const { article, label, nameInAddress, addressPattern = '{name}' } = registryOf(registry);
  const downloads = downloadsUnitOf(registry);
  const uncounted = downloads || isDownloadsPending(registry) ? '' : ` ${label} publishes no download counts.`;
  const first = downloads ? 'downloads' : 'dependents-stars';
  const rankedBy = `${downloads ? 'downloads in each calendar month, by ' : ''}the stars of the repositories that use them, and by how many do`;
  const name = nameInAddress ? ` (${addressPattern} ${nameInAddress})` : '';
  return [
    `- [${label} package rankings](${url(packageRankingPath(first, 1, registry))}): ${label} packages ranked by ${rankedBy}. Beta.${uncounted}`,
    `- Package page: ${url(`/package/${registry}/${addressPattern}`)}${name} — who uses ${article} ${label} package: every repository with 100+ stars that depends on it directly, with ${downloads ? 'its downloads by calendar month and ' : ''}ranks.`,
    `- Package facts in markdown: ${url(`/package/${registry}/${addressPattern}/facts.md`)} — the same as the package page, for agents: dependents${downloads ? ', downloads' : ''} and ranks, each with its link.`,
  ];
}

/**
 * The site's llms.txt (llmstxt.org): an H1, a one-line summary, then link sections. Top-level pages, and the address
 * patterns of per-item pages (never one person's or one project's own URL). `contribute`: Contribute is launched, so its pages for agents, the setup a person finishes before their agent takes an issue, and its pull request timelines are listed. The packages section
 * lists the package rankings, the address patterns of a package's page and a repository's Used by tab, and the Unsung
 * heroes archive. Learn's pages are listed with its courses (`learnCourses`, each with its Markdown copy), and its page
 * for maintainers with Contribute. Interviews' pages are listed only when `interviews` is given, which the route does
 * once Interviews is open to everyone: its home, How it works, and each company and plan with its Markdown copy.
 * `findings`: the findings' index answers, so it is listed with its copy and its feed.
 */
export function llmsTxtOf({
  contribute,
  learnCourses = [],
  interviews = null,
  findings = false,
}: {
  contribute: boolean;
  learnCourses?: readonly (Pick<LearnCourseCard, 'slug' | 'name' | 'covers'> &
    Partial<Pick<LearnCourseCard, 'kind' | 'project'>>)[];
  interviews?: Pick<InterviewsHomeFieldsFragment, 'companies'> | null;
  findings?: boolean;
}): string {
  const url = (path: string) => `${SITE_URL}${path}`;
  const courseLine = (course: (typeof learnCourses)[number]) =>
    `- [${linkSafeLine(course.name)}](${url(courseMarkdownHrefOf(course))}): ${linkSafeLine(course.covers) || 'a course of GitRanks Learn'}`;
  const projects = learnCourses.filter(isProjectCourse);
  const lines = [`# ${SITE_NAME}`, '', `> ${SITE_DESCRIPTION}`, ''];
  if (contribute) {
    lines.push(
      '## Contribute',
      '',
      `- [For AI agents](${url('/contribute/agents.md')}): open-source issues ready to work on, for your agent over MCP; your person approves every pull request`,
      `- [MCP server docs](${url('/contribute/mcp')}): sign in with GitHub from Claude Code, Codex, ChatGPT, Cursor, Gemini CLI, Antigravity, VS Code, claude.ai, Kiro and more, or use a token`,
      `- [Questions](${url('/contribute/faq')})`,
      `- [Continue in another agent](${url(CONTINUE_PATH)}): for a client with no terminal, how to go on in Claude Code or Codex`,
      `- [Contribute in Markdown](${url(CONTRIBUTE_LANDING_MARKDOWN_PATH)}): what Contribute is, its two ways and its steps`,
      '',
      agentSetupLineOf(SITE_URL),
      '',
    );
    // Its pull request timelines: what one is, its address, its Markdown and its sitemap.
    lines.push(
      '## Pull request timelines',
      '',
      "Every pull request opened with GitRanks Contribute or GitRanks Learn can have a public page of how it was made: the fix, our checks, the approval, the maintainers' review rounds, and the merge or close. No conversation with the agent, no costs. A Learn fix has a second view, Learn from it: its walkthrough and the lesson it used.",
      '',
      `- How it was made: ${url('/contribute/pr/<owner>/<repo>/<number>')}`,
      `- Learn from it: ${url('/learn/fixes/<owner>/<repo>/<number>')}`,
      `- Markdown, both views: ${url('/contribute/pr/<owner>/<repo>/<number>/timeline.md')}`,
      `- [Sitemap](${url('/sitemaps/contribute-prs/sitemap.xml')}): every public pull request page`,
      '',
    );
  }
  lines.push(
    '## Learn',
    '',
    `- [GitRanks Learn](${url(LEARN_PATH)}): short programming lessons, each one idea with an example and one question, then real open-source issues to use them on ([Markdown](${url(LEARN_LANDING_MARKDOWN_PATH)}))`,
    `- [All courses](${url(LEARN_COURSES_PATH)}) ([Markdown](${url(LEARN_COURSES_MARKDOWN_PATH)}))`,
    ...learnCourses.filter((course) => !isProjectCourse(course)).map(courseLine),
    // The courses about one project, under their group's name, each written by GitRanks from the project's code.
    ...(projects.length
      ? [`- ${PROJECT_SECTION.title}: courses about one project, written by GitRanks from its docs and code`]
      : []),
    ...projects.map((course) => `  ${courseLine(course)}`),
    // The page for maintainers is Contribute's, so it is listed with Contribute.
    ...(contribute ? [`- [For maintainers](${url(LEARN_MAINTAINERS_PATH)}): what a Learn pull request is`] : []),
    '',
  );
  if (interviews) lines.push(...interviewsLlmsLinesOf(interviews, url));
  if (findings) {
    lines.push(
      '## Findings',
      '',
      'A finding is one fact about GitHub or open source that GitRanks counted from public data. Its page has the numbers, how we counted them and the day of the data.',
      '',
      `- [Findings](${url(FINDINGS_INDEX_PATH)}): the newest ones and the monthly reports ([Markdown](${url(findingsTextPath(FINDINGS_INDEX_PATH))}), [feed](${url(FINDINGS_FEED_PATH)}))`,
      `- The Markdown copy of a finding or a monthly report: its address with ${findingsTextPath('')} at the end`,
      '',
    );
  }
  lines.push(
    '## Rankings and badges',
    '',
    `- [Home](${url('/')}): GitHub developers ranked by stars, followers and contributions`,
    `- [Organizations](${url('/orgs')})`,
    `- [README badges](${url('/badge')}): badges for profiles, organizations and repositories`,
    `- [Badge gallery](${url('/badge/gallery')})`,
    `- [How ranking works](${url('/methodology')})`,
    `- A person's Skills page, in Markdown: ${url('/profile/<login>/skills.md')} — lessons learned and fixes merged through GitRanks, when the person shows the page`,
    '',
  );
  lines.push(
    '## Packages',
    '',
    ...REGISTRY_IDS.flatMap((registry) => registryPackageLines(registry, url)),
    `- Repository "Used by": ${url('/repo/{owner}/{name}/used-by')} — the same for every package a repository publishes.`,
    `- [How package rankings work](${url('/methodology/packages')})`,
    `- [Unsung heroes](${url('/unsung-heroes')}): one open-source project a week that a lot of software runs on, and few people star`,
    '',
  );
  return lines.join('\n');
}
