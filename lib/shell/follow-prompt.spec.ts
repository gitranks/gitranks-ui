import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { followPromptOf, followPromptsOf, hasFollowPrompts } from './follow-prompt';

vi.mock('server-only', () => ({}));

afterEach(() => vi.unstubAllEnvs());

const urlsOf = (value: string | undefined) =>
  Object.fromEntries(Object.entries(followPromptsOf(value)).map(([name, prompt]) => [name, prompt.url]));

describe('followPromptsOf', () => {
  it.each([undefined, '', ' , '])('turns nothing on for %j', (value) => {
    expect(followPromptsOf(value)).toEqual({});
  });

  it('links each placement to its channel, or to the invite link made for it', () => {
    expect(urlsOf('repo_page, ranking_page:Ab-c_12345,interview_guide')).toEqual({
      repo_page: 'https://t.me/gitranks',
      ranking_page: 'https://t.me/+Ab-c_12345',
      interview_guide: 'https://t.me/roleford',
    });
  });

  it.each([
    ['an unknown placement', 'home_page'],
    ['a name every object has', 'toString'],
    ['an empty code', 'repo_page:'],
    ['a whole address', 'repo_page:https://t.me/+AbCdEfGhIjKl'],
    ['a phone number, which is a link to a person', 'repo_page:15550001111'],
    ['a short word', 'repo_page:repo'],
    ['a code of another shape', 'repo_page:AbCdEfGh/IjKl'],
    ['a code over 32 characters', `repo_page:${'a'.repeat(33)}`],
  ])('leaves out %s and keeps the rest', (_, entry) => {
    expect(urlsOf(`${entry},ranking_page`)).toEqual({ ranking_page: 'https://t.me/gitranks' });
  });

  it.each(['repo_page:15550001111,repo_page', 'repo_page,repo_page:repo'])(
    'keeps a placement with a bad code off, never on with a default link: %s',
    (value) => {
      expect(urlsOf(value)).toEqual({});
    },
  );

  it('keeps the first of a placement named twice', () => {
    expect(urlsOf('repo_page:first-code,repo_page:second-code')).toEqual({ repo_page: 'https://t.me/+first-code' });
  });
});

describe('followPromptOf', () => {
  it('is off until the environment names the placement', () => {
    vi.stubEnv('FOLLOW_PROMPTS', undefined);
    expect(followPromptOf('repo_page')).toBeNull();
    expect(hasFollowPrompts()).toBe(false);
    vi.stubEnv('FOLLOW_PROMPTS', 'repo_page');
    expect(hasFollowPrompts()).toBe(true);
    expect(followPromptOf('repo_page')?.url).toBe('https://t.me/gitranks');
    expect(followPromptOf('ranking_page')).toBeNull();
    vi.stubEnv('CONTENT_ENGINE_HOLD', 'on');
    expect(followPromptOf('repo_page')).toBeNull();
    expect(hasFollowPrompts()).toBe(false);
  });

  it('reaches the running site as a setting that may be unset', () => {
    const workflow = readFileSync(join(import.meta.dirname, '../../.github/workflows/hz-deploy.yml'), 'utf8');
    expect(workflow).toMatch(/^\s*FOLLOW_PROMPTS: \$\{\{ vars\.FOLLOW_PROMPTS \}\}$/m);
    expect(workflow).toMatch(/^\s*optional="[^"]*\bFOLLOW_PROMPTS\b[^"]*"$/m);
    expect(workflow).not.toMatch(/^\s*names="[^"]*\bFOLLOW_PROMPTS\b/m);
  });

  it('reaches the build too, so a page drawn once by the build agrees with the running site', () => {
    const file = (path: string) => readFileSync(join(import.meta.dirname, '../..', path), 'utf8');
    expect(file('.github/workflows/hz-deploy.yml')).toMatch(/^\s*FOLLOW_PROMPTS=\$\{\{ vars\.FOLLOW_PROMPTS \}\}$/m);
    expect(file('Dockerfile')).toMatch(/^ARG FOLLOW_PROMPTS\r?\nENV FOLLOW_PROMPTS=\$FOLLOW_PROMPTS\r?$/m);
  });
});
