import type { LearnIssueLesson } from './issues.types';
import type {
  FixAddress,
  FixAddressState,
  FixMine,
  Walkthrough,
  WalkthroughAnswers,
  WalkthroughOption,
  WalkthroughPart,
  WalkthroughQuestion,
} from './walkthrough.types';
import { countOf, walkthroughBlocksOf } from './walkthrough-blocks';
import { recordOrNull, stringOrNull } from '@/lib/parse/unknown';

export function lessonOf(value: unknown): LearnIssueLesson | null {
  const lesson = recordOrNull(value);
  const slug = stringOrNull(lesson?.slug);
  const title = stringOrNull(lesson?.title);
  if (!lesson || !slug || !title) return null;
  return { slug, title, course: stringOrNull(lesson.course) ?? '', courseName: stringOrNull(lesson.courseName) ?? '' };
}

function questionOf(value: unknown): WalkthroughQuestion | null {
  const question = recordOrNull(value);
  const id = stringOrNull(question?.id);
  const prompt = stringOrNull(question?.prompt);
  if (!question || !id || prompt === null || !Array.isArray(question.options) || question.options.length < 2) {
    return null;
  }
  const options: WalkthroughOption[] = [];
  for (const raw of question.options) {
    const option = recordOrNull(raw);
    const optionId = stringOrNull(option?.id);
    const text = stringOrNull(option?.text);
    if (!option || !optionId || text === null || typeof option.right !== 'boolean') return null;
    options.push({ id: optionId, text, right: option.right, why: stringOrNull(option.why) ?? '' });
  }
  if (!options.some((option) => option.right)) return null;
  return { id, multi: question.multi === true, prompt, options };
}

/** A public walkthrough, or null when the read is not of its shape or has no part to ask. */
export function walkthroughOf(value: unknown): Walkthrough | null {
  const read = recordOrNull(value);
  const repo = stringOrNull(read?.repo);
  const fixer = stringOrNull(read?.fixer);
  const issueNumber = countOf(read?.issueNumber);
  const number = countOf(read?.number);
  const version = countOf(read?.version);
  if (!read || !repo || !fixer || !issueNumber || !number || version === null || !Array.isArray(read.parts)) {
    return null;
  }
  const parts: WalkthroughPart[] = [];
  for (const raw of read.parts) {
    const part = recordOrNull(raw);
    const id = stringOrNull(part?.id);
    const question = questionOf(part?.question);
    if (!part || !id || !question) return null;
    parts.push({ id, heading: stringOrNull(part.heading) ?? '', blocks: walkthroughBlocksOf(part.blocks), question });
  }
  if (!parts.length) return null;
  return {
    repo,
    issueNumber,
    number,
    title: stringOrNull(read.title) ?? '',
    language: stringOrNull(read.language),
    fixer,
    version,
    lesson: lessonOf(read.lesson),
    parts,
  };
}

/**
 * A person's answers, or null when the read is not of their shape. Answers come with their walkthrough: shared ones
 * as everyone reads them, and the fixer's own (`own`) shared or not. Answers with nothing to show read as kept
 * private, so the page never draws an empty answers page.
 */
export function walkthroughAnswersOf(
  value: unknown,
  { own = false }: { own?: boolean } = {},
): WalkthroughAnswers | null {
  const read = recordOrNull(value);
  const login = stringOrNull(read?.login);
  if (!read || !login || typeof read.shared !== 'boolean') return null;
  const walkthrough = walkthroughOf(read.walkthrough);
  const answers = Array.isArray(read.answers)
    ? read.answers.flatMap((raw) => {
        const answer = recordOrNull(raw);
        const question = stringOrNull(answer?.question);
        const tries = countOf(answer?.tries);
        return question && tries ? [{ question, tries }] : [];
      })
    : null;
  const shown = (read.shared || own) && walkthrough && answers ? { walkthrough, answers } : null;
  return {
    login,
    passedAt: stringOrNull(read.passedAt),
    shared: read.shared && (own || !!shown),
    readers: countOf(read.readers) || null,
    walkthrough: shown?.walkthrough ?? null,
    answers: shown?.answers ?? null,
  };
}

const ADDRESS_STATES = new Set<FixAddressState>(['LIVE', 'REMOVED', 'PRIVATE', 'MISSING']);

/** Where a fix's address leads, or null for a read of another shape. */
export function fixAddressOf(value: unknown): FixAddress | null {
  const read = recordOrNull(value);
  const state = stringOrNull(read?.state)?.toUpperCase() as FixAddressState | undefined;
  if (!read || !state || !ADDRESS_STATES.has(state)) return null;
  return {
    state,
    owner: stringOrNull(read.owner),
    repo: stringOrNull(read.repo),
    number: countOf(read.number) || null,
    login: stringOrNull(read.login),
  };
}

/** The person's side of a fix, or null for none (signed out, Learn not open to them, a read of another shape). */
export function fixMineOf(value: unknown): FixMine | null {
  const read = recordOrNull(value);
  if (!read || typeof read.fixer !== 'boolean') return null;
  const first = Array.isArray(read.similar) ? recordOrNull(read.similar[0]) : null;
  const similar = stringOrNull(recordOrNull(recordOrNull(first?.issue)?.issue)?.id);
  return {
    fixer: read.fixer,
    held: read.fixer && read.walkthroughHeld === true,
    passedAt: stringOrNull(read.passedAt),
    similar: similar || null,
  };
}
