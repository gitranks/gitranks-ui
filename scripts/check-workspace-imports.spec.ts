import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import {
  ALLOWED,
  crosses,
  crossingsOf,
  isChecked,
  isServerActionSource,
  moduleOf,
  problemsOf,
  serverActionsUnder,
  zoneOf,
} from './check-workspace-imports.mjs';

describe('the workspace import rule', () => {
  it('names the folders, and leaves the site-wide modules free', () => {
    expect(zoneOf('lib/workspace/paths.ts')).toBe('lib/workspace');
    expect(zoneOf('components/workspace/pull-request/review-view.tsx')).toBe('components/workspace/pull-request');
    expect(zoneOf('components/contribute/screens/landing.tsx')).toBe('app/contribute');
    expect(zoneOf('components/learn/front/learn-front.tsx')).toBe('app/learn');
    expect(zoneOf('app/(workspace)/learn/page.tsx')).toBe('app/learn');
    expect(zoneOf('app/(onboarding)/contribute/start/page.tsx')).toBe('app/contribute');
    expect(zoneOf('app/(onboarding)/learn/start/page.tsx')).toBe('app/learn');
    expect(zoneOf('app/(learn)/layout.tsx')).toBe('app/learn');
    expect(zoneOf('app/(learn)/learn/courses/page.tsx')).toBe('app/learn');
    expect(zoneOf('app/(player)/learn/review/page.tsx')).toBe('app/learn');
    expect(zoneOf('app/(public)/learn/about/page.tsx')).toBe('app/learn');
    expect(zoneOf('app/(public)/contribute/faq/page.tsx')).toBeNull();
    expect(zoneOf('components/ui/button.tsx')).toBeNull();
    expect(zoneOf('lib/utils.ts')).toBeNull();
    expect(zoneOf('app/(pr-timeline)/contribute/pr/[owner]/route.ts')).toBeNull();
  });

  it("names Build's folders, its start flow inside the flow frame among them", () => {
    expect(zoneOf('lib/build/paths.ts')).toBe('lib/build');
    expect(zoneOf('components/build/bar/build-bar.tsx')).toBe('components/build');
    expect(zoneOf('app/(build)/layout.tsx')).toBe('app/build');
    expect(zoneOf('app/(build-player)/build/[project]/[step]/page.tsx')).toBe('app/build');
    expect(zoneOf('app/(onboarding)/build/start/page.tsx')).toBe('app/build');
    expect(zoneOf('app/api/me/build/bar/route.ts')).toBe('app/build');
  });

  it("names the shared pages under /my, Approve among them, and the fixer's walkthrough as Learn's", () => {
    expect(zoneOf('app/(workspace)/my/settings/page.tsx')).toBe('app/shared');
    expect(zoneOf('app/(workspace)/my/pull-requests/[owner]/[repo]/[issue]/(latest)/page.tsx')).toBe('app/shared');
    expect(zoneOf('app/(player)/my/layout.tsx')).toBe('app/shared');
    expect(zoneOf('app/(player)/my/pull-requests/[owner]/[repo]/[issue]/approve/page.tsx')).toBe('app/shared');
    expect(zoneOf('app/(player)/my/pull-requests/[owner]/[repo]/[issue]/walkthrough/page.tsx')).toBe('app/learn');
    expect(zoneOf('app/(player)/my/walkthrough/parts/answer.tsx')).toBe('app/learn');
    // A pull request's lesson is Learn's own page under /my.
    expect(zoneOf('app/(workspace)/my/pull-requests/[owner]/[repo]/[issue]/(latest)/lesson/page.tsx')).toBe(
      'app/learn',
    );
    expect(zoneOf('app/(workspace)/my/pull-requests/[owner]/[repo]/[issue]/earlier/[id]/lesson/page.tsx')).toBe(
      'app/learn',
    );
    expect(zoneOf('app/(workspace)/my/lessons/page.tsx')).toBe('app/shared');
    expect(zoneOf('app/(workspace)/my/progress/page.tsx')).toBe('app/shared');
    const lesson = 'app/(workspace)/my/pull-requests/[owner]/[repo]/[issue]/(latest)/lesson/page.tsx';
    expect(crosses(lesson, 'components/learn/walkthrough/answer')).toBe(false);
    expect(crosses(lesson, 'components/contribute/mode-switch')).toBe(true);
    // A segment that only starts with the word is not the walkthrough.
    expect(zoneOf('app/(player)/my/walkthroughs/page.tsx')).toBe('app/shared');
    expect(zoneOf('app/(player)/learn/layout.tsx')).toBe('app/learn');
    expect(zoneOf('app/(player)/layout.tsx')).toBe('app/learn');
  });

  it('keeps both products out of a shared page, and lets it use the shared parts and the site-wide ones', () => {
    const approve = 'app/(player)/my/pull-requests/[owner]/[repo]/[issue]/approve/page.tsx';
    for (const own of [
      'lib/learn/learn.data',
      'components/learn/lesson-flow',
      'components/learn/front/lesson-view',
      'lib/contribute/set-format',
      'components/contribute/mode-switch',
      'components/contribute/screens/pr-timeline-view',
    ]) {
      expect(crosses(approve, own)).toBe(true);
      expect(crosses('app/(workspace)/my/settings/page.tsx', own)).toBe(true);
    }
    for (const shared of [
      'components/course-kit/player/player-strip',
      'components/course-kit/player/use-player',
      'components/course-kit/blocks/visual-block',
      'components/workspace/fix-page/timeline-rail',
      'lib/course-kit/player',
      'components/layout/header/header',
      'components/ui/button',
    ]) {
      expect(crosses(approve, shared)).toBe(false);
    }
    // The walkthrough is Learn's: Learn's own code, never Contribute's.
    const walkthrough = 'app/(player)/my/pull-requests/[owner]/[repo]/[issue]/walkthrough/page.tsx';
    expect(crosses(walkthrough, 'components/learn/question/answer-part')).toBe(false);
    expect(crosses(walkthrough, 'components/contribute/mode-switch')).toBe(true);
  });

  it("lets both products use the player's frame, the block renderer and the timeline's rail from the shared folder", () => {
    for (const shared of [
      'components/course-kit/player/player-strip',
      'components/course-kit/blocks/visual-block',
      'components/workspace/fix-page/timeline-rail',
    ]) {
      expect(crosses('components/learn/review/review-parts.tsx', shared)).toBe(false);
      expect(crosses('components/contribute/screens/pr-timeline-view.tsx', shared)).toBe(false);
      expect(crosses('app/(learn)/learn/fixes/page.tsx', shared)).toBe(false);
    }
    for (const file of [
      'components/course-kit/player/player-strip.tsx',
      'components/course-kit/player/use-player.ts',
      'components/course-kit/blocks/visual-block.tsx',
      'components/course-kit/blocks/lesson-block.tsx',
      'components/course-kit/blocks/rich-text.tsx',
      'components/workspace/fix-page/timeline-rail.tsx',
      'lib/course-kit/player.ts',
      'lib/course-kit/blocks/learn-visual.ts',
    ]) {
      expect(crossingsOf(file, readFileSync(file, 'utf8'))).toEqual([]);
    }
  });

  it('lets every product import the course kernel, which imports none of them', () => {
    for (const file of [
      'lib/learn/check.ts',
      'lib/build/test.ts',
      'lib/interviews/plan.ts',
      'lib/contribute/overview.ts',
      'lib/workspace/paths.ts',
    ]) {
      expect(crosses(file, 'lib/course-kit/learn-question')).toBe(false);
      // Its drawn part is for the folders that draw.
      expect(crosses(file, 'components/course-kit/question/answer-part')).toBe(true);
    }
    for (const file of [
      'components/build/test/test-parts.tsx',
      'components/contribute/mode-cards.tsx',
      'components/interviews/company-logo.tsx',
      'components/learn/lesson-flow.tsx',
      'components/skills/skill-row.tsx',
      'components/workspace/ui/primitives.tsx',
      'components/workspace/pull-request/review-view.tsx',
      'app/(interviews)/layout.tsx',
      'app/(build)/layout.tsx',
    ]) {
      expect(crosses(file, 'components/course-kit/question/answer-part')).toBe(false);
    }
    // The gates into Build and Interviews stay light; the logic draws nothing.
    for (const file of [
      'components/build/doors-gate.tsx',
      'components/learn/interviews-gate/courses-gate.tsx',
      'lib/course-kit/player.ts',
    ]) {
      expect(crosses(file, 'components/course-kit/question/answer-part')).toBe(true);
    }
    expect(crosses('components/course-kit/question/answer-part.tsx', 'lib/course-kit/learn-question')).toBe(false);
    for (const product of [
      'lib/workspace/paths',
      'lib/learn/paths',
      'lib/build/paths',
      'lib/interviews/paths',
      'lib/contribute/overview',
      'lib/skills/skills',
      'components/workspace/ui/primitives',
    ]) {
      expect(crosses('lib/course-kit/player.ts', product)).toBe(true);
      expect(crosses('components/course-kit/player/use-player.ts', product)).toBe(true);
    }
  });

  it("lets the pull request's page link to Learn, and its routes hand it Learn's part, by one module each", () => {
    const parts = 'components/workspace/pull-request/page-links.ts';
    expect(crosses(parts, 'lib/learn/learn-links')).toBe(false);
    expect(crosses(parts, 'lib/learn/paths')).toBe(true);
    expect(crosses(parts, 'lib/learn/actions')).toBe(true);
    expect(crosses('components/workspace/ui/home-box.tsx', 'lib/learn/learn-links')).toBe(true);
    const route = 'app/(workspace)/my/pull-requests/[owner]/[repo]/[issue]/(latest)/page.tsx';
    expect(crosses(route, 'components/learn/pull-request-gate')).toBe(false);
    expect(crosses(route, 'components/learn/walkthrough/walkthrough-take-down')).toBe(true);
    expect(crosses(parts, 'components/learn/pull-request-gate')).toBe(true);
  });

  it('keeps the shared library to itself', () => {
    expect(crosses('lib/workspace/needs-you.ts', 'lib/workspace/paths')).toBe(false);
    expect(crosses('lib/workspace/needs-you.ts', 'lib/utils')).toBe(false);
    expect(crosses('lib/workspace/needs-you.ts', 'lib/learn/learn-path')).toBe(true);
    expect(crosses('lib/workspace/needs-you.ts', 'lib/contribute/set-format')).toBe(true);
    expect(crosses('lib/workspace/needs-you.ts', 'components/workspace/ui/primitives')).toBe(true);
  });

  it('lets every folder use the light sign-in, which imports neither side', () => {
    expect(zoneOf('lib/auth/light-sign-in.ts')).toBe('lib/auth');
    expect(crosses('lib/contribute/maintainers.data.ts', 'lib/auth/light-sign-in')).toBe(false);
    expect(crosses('lib/learn/actions.ts', 'lib/auth/light-sign-in')).toBe(false);
    expect(crosses('lib/auth/light-sign-in.ts', 'lib/workspace/paths')).toBe(false);
    expect(crosses('lib/auth/light-sign-in.ts', 'lib/learn/learn-path')).toBe(true);
    expect(crosses('lib/auth/light-sign-in.ts', 'lib/contribute/profile-picks')).toBe(true);
  });

  it('keeps the two sides apart, both ways', () => {
    expect(crosses('lib/contribute/overview.ts', 'lib/workspace/format')).toBe(false);
    expect(crosses('lib/contribute/overview.ts', 'lib/learn/learn-path')).toBe(true);
    expect(crosses('lib/learn/learn-home.ts', 'lib/contribute/overview')).toBe(true);
    expect(crosses('components/contribute/mode-cards.tsx', 'components/workspace/ui/primitives')).toBe(false);
    expect(crosses('components/contribute/mode-cards.tsx', 'lib/contribute/set-format')).toBe(false);
    expect(crosses('components/contribute/mode-cards.tsx', 'components/learn/lesson-flow')).toBe(true);
    expect(crosses('components/learn/lesson-flow.tsx', 'lib/learn/actions')).toBe(false);
    expect(crosses('components/learn/lesson-flow.tsx', 'components/contribute/mode-cards')).toBe(true);
    expect(crosses('components/contribute/screens/landing.tsx', 'lib/learn/learn-path')).toBe(true);
    expect(crosses('components/contribute/screens/landing.tsx', 'components/workspace/ui/primitives')).toBe(false);
    expect(crosses('components/learn/front/learn-home.tsx', 'components/contribute/screens/landing')).toBe(true);
    expect(crosses('components/learn/front/learn-home.tsx', 'components/workspace/ui/primitives')).toBe(false);
    // A product's parts do not draw its pages' screens.
    expect(crosses('components/contribute/mode-cards.tsx', 'components/contribute/screens/landing')).toBe(true);
    expect(crosses('components/learn/lesson-flow.tsx', 'components/learn/front/learn-front')).toBe(true);
  });

  it("names Interviews' folders and routes", () => {
    expect(zoneOf('lib/interviews/paths.ts')).toBe('lib/interviews');
    expect(zoneOf('components/interviews/bar/interviews-bar.tsx')).toBe('components/interviews');
    expect(zoneOf('app/(interviews)/layout.tsx')).toBe('app/interviews');
    expect(zoneOf('app/(interviews)/interviews/[company]/logo-64.png/route.ts')).toBe('app/interviews');
    expect(zoneOf('app/(interviews-player)/interviews/[company]/[plan]/next/page.tsx')).toBe('app/interviews');
    expect(zoneOf('app/api/me/interviews/bar/route.ts')).toBe('app/interviews');
  });

  it('keeps Interviews to itself, the shared folders and the site-wide modules', () => {
    expect(crosses('components/interviews/company-logo.tsx', 'lib/interviews/company-logo')).toBe(false);
    expect(crosses('app/(interviews)/layout.tsx', 'components/interviews/bar/interviews-bar')).toBe(false);
    expect(crosses('app/(interviews)/layout.tsx', 'components/layout/header/header')).toBe(false);
    expect(crosses('components/interviews/sources/wrong-form.tsx', 'components/ui/button')).toBe(false);
    expect(crosses('components/interviews/x.tsx', 'components/workspace/ui/show-more')).toBe(false);
    expect(crosses('lib/interviews/interviews-gate.ts', 'lib/workspace/paths')).toBe(false);
    // Nothing of Learn's, Contribute's or Build's, and nothing of Interviews' in theirs.
    for (const other of ['lib/learn/course', 'components/learn/course/course-header', 'lib/build/paths']) {
      expect(crosses('lib/interviews/paths.ts', other)).toBe(true);
      expect(crosses('components/interviews/x.tsx', other)).toBe(true);
      expect(crosses('app/(interviews)/interviews/page.tsx', other)).toBe(true);
    }
    expect(crosses('components/interviews/x.tsx', 'components/workspace/pull-request/review-view')).toBe(true);
    expect(crosses('lib/interviews/paths.ts', 'components/interviews/company-logo')).toBe(true);
    expect(crosses('lib/learn/course.ts', 'lib/interviews/paths')).toBe(true);
    expect(crosses('components/build/project-card.tsx', 'components/interviews/company-logo')).toBe(true);
  });

  it("lets the routes of Learn's pages and an issue's page draw Build's doors, through the gate alone, which holds no Build words", () => {
    expect(zoneOf('components/build/doors-gate.tsx')).toBe('components/build/doors-gate');
    expect(zoneOf('components/build/doors/course-build-line.tsx')).toBe('components/build/doors');
    for (const page of [
      'app/(learn)/learn/components/course-with-build.tsx',
      'app/(workspace)/my/issues/[id]/page.tsx',
      'app/(workspace)/contribute/page.tsx',
      'app/profile/[login]/skills/page.tsx',
      'components/learn/front/learn-front.tsx',
      'components/contribute/screens/issues-mode.tsx',
      // Pages and parts no product owns.
      'app/page.tsx',
      'components/layout/header/components/main-menu.tsx',
      'lib/routing/site-nav.ts',
    ]) {
      expect(isChecked(page)).toBe(true);
      expect(crosses(page, 'components/build/doors/issue-build-line')).toBe(true);
    }
    expect(crosses('app/(build)/build/page.tsx', 'components/build/doors/door-marks')).toBe(false);
    // The header and the front page draw some of Build's components, so these fetch no door either.
    expect(crosses('components/build/build-viewer.ts', 'components/build/doors/door-marks')).toBe(true);
    expect(crosses('app/page.tsx', 'components/build/doors')).toBe(true);
    expect(crosses('components/build/doors/course-build-line.tsx', 'lib/build/paths')).toBe(false);
    expect(crosses('app/(learn)/learn/components/course-with-build.tsx', 'components/build/doors-gate')).toBe(false);
    expect(crosses('components/learn/course/course-header.tsx', 'components/build/doors-gate')).toBe(true);
    expect(crosses('app/(workspace)/my/issues/[id]/page.tsx', 'components/build/doors-gate')).toBe(false);
    expect(crosses('components/workspace/masked-issue/issue-page-screen.tsx', 'components/build/doors-gate')).toBe(
      true,
    );
    expect(crosses('components/learn/course/course-header.tsx', 'components/build/doors/course-build-line')).toBe(true);
    expect(crosses('components/workspace/masked-issue/issue-page-screen.tsx', 'components/build/build-viewer')).toBe(
      true,
    );
    expect(crosses('components/build/doors-gate.tsx', 'components/build/doors/doors-parts')).toBe(false);
    expect(crosses('components/build/doors-gate.tsx', 'lib/build/paths')).toBe(true);
  });

  it("lets Learn's components import Interviews' parts on Learn's pages, and nothing else of Interviews", () => {
    expect(zoneOf('components/learn/interviews-gate/courses-gate.tsx')).toBe('components/learn/interviews-gate');
    expect(crosses('components/learn/courses/courses-view.tsx', 'components/learn/interviews-gate/courses-gate')).toBe(
      false,
    );
    expect(crosses('components/learn/courses/courses-view.tsx', 'components/interviews/company-logo')).toBe(true);
    expect(crosses('components/learn/courses/courses-view.tsx', 'lib/interviews/paths')).toBe(true);
    expect(crosses('lib/learn/course.ts', 'components/learn/interviews-gate/courses-interviews')).toBe(true);
    expect(crosses('components/contribute/mode-cards.tsx', 'components/learn/interviews-gate/plan-row')).toBe(true);
    expect(crosses('app/(workspace)/my/start/page.tsx', 'components/learn/interviews-gate/plan-row')).toBe(true);
    expect(crosses('components/skills/skill-row.tsx', 'components/learn/interviews-gate/plan-row')).toBe(true);
    // The parts read Interviews and Learn's types; the rest of Interviews never reads Learn.
    expect(crosses('components/learn/interviews-gate/courses-gate.tsx', 'components/interviews/company-logo')).toBe(
      false,
    );
    const gate = 'components/learn/interviews-gate/courses-gate.tsx';
    expect(crosses(gate, 'lib/learn/courses-interviews', undefined, true)).toBe(false);
    expect(crosses(gate, 'lib/learn/courses-interviews')).toBe(true);
    expect(crosses(gate, 'components/learn/courses/course-card', undefined, true)).toBe(true);
    expect(crosses(gate, 'components/learn/courses/course-card')).toBe(true);
    expect(crosses('components/interviews/company-logo.tsx', 'lib/learn/course', undefined, true)).toBe(true);
  });

  it("lets the parts of Interviews on Learn's pages read Learn's types alone", () => {
    const gate = 'components/learn/interviews-gate/courses-gate.tsx';
    const source = [
      "import type { CoursesInterviews } from '@/lib/learn/courses-interviews.types';",
      "export type { LearnCourseCard } from '@/lib/learn/course';",
      'import {',
      '  type LearnCourseCard,',
      "} from '@/lib/learn/course';",
      "import { coursesSearchOf } from '@/lib/learn/course';",
      "const paths = import('@/lib/learn/paths');",
    ].join('\n');
    expect(crossingsOf(gate, source)).toEqual([`${gate} -> lib/learn/course`, `${gate} -> lib/learn/paths`]);
  });

  it('lets no shared component read Learn', () => {
    expect(crosses('components/workspace/pull-request/review-view.tsx', 'lib/learn/check')).toBe(true);
    expect(crosses('components/workspace/agent/agent-connect.tsx', 'lib/learn/check')).toBe(true);
    expect(crosses('components/workspace/pull-request/review-view.tsx', 'lib/contribute/overview')).toBe(true);
  });

  it('reads every kind of import line, from the file or from the root', () => {
    const source = `import 'server-only';
import { a } from './paths';
import type { B } from '@/lib/learn/check';
import {
  c,
} from '../contribute/set-format';
export { d } from '@/lib/workspace/format';
const e = await import('@/lib/learn/learn-path');`;
    expect(crossingsOf('lib/workspace/x.ts', source)).toEqual([
      'lib/workspace/x.ts -> lib/learn/check',
      'lib/workspace/x.ts -> lib/contribute/set-format',
      'lib/workspace/x.ts -> lib/learn/learn-path',
    ]);
    expect(moduleOf('lib/workspace/x.ts', 'react')).toBeNull();
    expect(moduleOf('lib/workspace/x.ts', './y.mjs')).toBe('lib/workspace/y');
  });

  it('names a module with `/` on every platform, so a crossing is found on Windows too', () => {
    expect(moduleOf('lib/learn/x.tsx', '@/components/learn/share/cards')).toBe('components/learn/share/cards');
    expect(moduleOf('lib/learn/x.tsx', '../../components/learn/share/cards.tsx')).toBe('components/learn/share/cards');
    expect(crossingsOf('lib/learn/x.tsx', `import { Card } from '@/components/learn/share/cards';`)).toEqual([
      'lib/learn/x.tsx -> components/learn/share/cards',
    ]);
  });

  it("names Skills' three folders, shared by both products, and the Learn card's folder as Learn's", () => {
    expect(zoneOf('lib/skills/paths.ts')).toBe('lib/skills');
    expect(zoneOf('components/skills/numbers-box.tsx')).toBe('components/skills');
    expect(zoneOf('app/profile/[login]/skills/page.tsx')).toBe('app/skills');
    expect(zoneOf('app/profile/[login]/skills/card.png/route.ts')).toBe('app/skills');
    expect(zoneOf('app/profile/[login]/page.tsx')).toBeNull();
    expect(zoneOf('app/profile/[login]/skills-old/page.tsx')).toBeNull();
    expect(zoneOf('components/learn/entity/learn-entity-card.tsx')).toBe('components/learn');
    expect(isChecked('components/skills/numbers-box.tsx')).toBe(true);
    expect(isChecked('app/profile/[login]/skills/page.tsx')).toBe(true);
  });

  it("lets Skills read Learn's parts and the shared ones, never Contribute's own code or Learn's server actions", () => {
    const page = 'app/profile/[login]/skills/page.tsx';
    for (const file of ['lib/skills/skills-share-card.ts', 'components/skills/course-card.tsx', page]) {
      for (const own of [
        'lib/contribute/set-format',
        'lib/learn/actions',
        'lib/learn/check.actions',
        'lib/learn/lesson-page.actions',
      ]) {
        expect(crosses(file, own)).toBe(true);
      }
      for (const shared of ['lib/skills/paths', 'lib/learn/paths', 'lib/learn/check', 'lib/workspace/format']) {
        expect(crosses(file, shared)).toBe(false);
      }
      expect(crosses(file, 'lib/utils')).toBe(false);
      expect(crosses(file, 'lib/auth/light-sign-in')).toBe(false);
    }
    const parts = 'components/skills/course-card.tsx';
    expect(crosses(parts, 'components/learn/course/squares')).toBe(false);
    expect(crosses(parts, 'components/workspace/ui/primitives')).toBe(false);
    expect(crosses(parts, 'components/skills/numbers-box')).toBe(false);
    expect(crosses(parts, 'components/contribute/mode-cards')).toBe(true);
    expect(crosses(parts, 'components/learn/front/learn-home')).toBe(true);
    expect(crosses(parts, 'app/profile/[login]/components/overview-page')).toBe(false);
    // The library reads no component; the page may draw any part but Contribute's and Learn's pages.
    expect(crosses('lib/skills/skills-share-card.ts', 'components/skills/numbers-box')).toBe(true);
    expect(crosses('lib/skills/skills-share-card.ts', 'components/learn/course/squares')).toBe(true);
    expect(crosses(page, 'components/learn/course/squares')).toBe(false);
    expect(crosses(page, 'components/skills/numbers-box')).toBe(false);
    expect(crosses(page, 'components/contribute/mode-cards')).toBe(true);
    expect(crosses(page, 'components/contribute/screens/landing')).toBe(true);
    expect(crosses(page, 'components/learn/front/learn-home')).toBe(true);
    expect(crosses(page, 'app/profile/[login]/components/overview-page')).toBe(false);
    expect(crossingsOf(page, `import { hide } from '../../../../lib/learn/settings.actions';`)).toEqual([
      `${page} -> lib/learn/settings.actions`,
    ]);
  });

  it("lets Skills read Build's library for its Built rows, never Build's components", () => {
    for (const file of ['lib/skills/skills-built.ts', 'components/skills/skills-built.tsx']) {
      expect(crosses(file, 'lib/build/paths')).toBe(false);
      expect(crosses(file, 'lib/build/project-card')).toBe(false);
      expect(crosses(file, 'components/build/project-card')).toBe(true);
    }
    // Build reads nothing of Skills.
    expect(crosses('lib/build/mine.ts', 'lib/skills/paths')).toBe(true);
  });

  it("reads a server action module from its file: 'use server' among the directives it starts with", () => {
    expect(isServerActionSource("'use server';\n\nexport async function a() {}")).toBe(true);
    expect(isServerActionSource('﻿// Changes a set.\n/* two */\n"use server"\nexport async function a() {}')).toBe(true);
    expect(isServerActionSource("'use strict';\n'use server';\nexport async function a() {}")).toBe(true);
    expect(isServerActionSource("import 'server-only';\n'use server';")).toBe(false);
    expect(isServerActionSource("export const mark = 'use server';")).toBe(false);
    expect(isServerActionSource("'use client';\nexport function A() {}")).toBe(false);
    expect(isServerActionSource('')).toBe(false);
  });

  it('keeps every server action module off Skills, whatever its name or folder, as its file says', () => {
    const isServerAction = serverActionsUnder('.');
    expect(isServerAction('lib/workspace/issue/issue-actions')).toBe(true);
    expect(isServerAction('lib/workspace/fair-use/fair-use.actions')).toBe(true);
    expect(isServerAction('lib/workspace/settings/key-settings.actions')).toBe(true);
    expect(isServerAction('app/following/actions')).toBe(true);
    expect(isServerAction('lib/workspace/format')).toBe(false);
    expect(isServerAction('lib/workspace/no-such-module')).toBe(false);
    for (const file of ['lib/skills/x.ts', 'components/skills/x.tsx', 'app/profile/[login]/skills/page.tsx']) {
      for (const action of [
        'lib/workspace/issue/issue-actions',
        'lib/workspace/fair-use/fair-use.actions',
        'app/following/actions',
      ]) {
        expect(crosses(file, action, isServerAction)).toBe(true);
      }
      expect(crosses(file, 'lib/workspace/format', isServerAction)).toBe(false);
      // By its name, without reading the file.
      expect(crosses(file, 'lib/learn/settings.actions')).toBe(true);
    }
    expect(
      crossingsOf('lib/skills/x.ts', `import { hide } from '@/lib/workspace/issue/issue-actions';`, isServerAction),
    ).toEqual(['lib/skills/x.ts -> lib/workspace/issue/issue-actions']);
    // Other folders keep their own rule.
    expect(crosses('components/workspace/x.tsx', 'lib/workspace/issue/issue-actions', isServerAction)).toBe(false);
    expect(crosses('app/following/page.tsx', 'app/following/actions', isServerAction)).toBe(false);
  });

  it("keeps each product's own folders off Skills, and the Learn card's folder off Contribute", () => {
    expect(crosses('lib/learn/course.data.ts', 'lib/skills/paths')).toBe(true);
    expect(crosses('lib/contribute/overview.ts', 'lib/skills/paths')).toBe(true);
    expect(crosses('components/contribute/mode-cards.tsx', 'components/skills/numbers-box')).toBe(true);
    expect(crosses('components/learn/entity/learn-entity-card.tsx', 'lib/learn/paths')).toBe(false);
    expect(crosses('components/learn/entity/learn-entity-card.tsx', 'components/learn/course/squares')).toBe(false);
    expect(crosses('components/learn/entity/learn-entity-card.tsx', 'lib/contribute/overview')).toBe(true);
    expect(crosses('components/learn/entity/learn-entity-card.tsx', 'components/skills/numbers-box')).toBe(true);
    expect(crosses('components/contribute/screens/landing.tsx', 'components/learn/entity/learn-entity-card')).toBe(
      true,
    );
    // Learn's own code still uses its server actions.
    expect(crosses('components/learn/lesson-flow.tsx', 'lib/learn/actions')).toBe(false);
  });

  it('checks the code, not its specs or fixtures', () => {
    expect(isChecked('lib/workspace/paths.ts')).toBe(true);
    expect(isChecked('lib/workspace/paths.spec.ts')).toBe(false);
    expect(isChecked('lib/workspace/__fixtures__/needs-you.ts')).toBe(false);
    expect(isChecked('components/ui/button.tsx')).toBe(true);
  });

  it('fails on a new crossing and on an allowed one that is gone', () => {
    expect(problemsOf(['a -> b'], ['a -> b'])).toEqual([]);
    expect(problemsOf(['a -> b', 'c -> d'], ['a -> b'])).toEqual(['not allowed: c -> d']);
    expect(problemsOf([], ['a -> b'])).toEqual(['no longer crosses, remove it from ALLOWED: a -> b']);
  });

  it('allows today only crossings that still exist', () => {
    const crossings = ALLOWED.map((entry) => entry.split(' -> ')[0]).flatMap((file) =>
      crossingsOf(file, readFileSync(file, 'utf8')),
    );
    expect(problemsOf(crossings).filter((problem) => problem.startsWith('no longer'))).toEqual([]);
  });
});
