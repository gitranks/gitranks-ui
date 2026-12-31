import { siteSection } from './proxy-rules';
import { buildSection } from '@/lib/build/proxy-rules';
import { contributeSection } from '@/lib/contribute/proxy-rules';
import { findingsSection } from '@/lib/findings/proxy-rules';
import { interviewsSection } from '@/lib/interviews/proxy-rules';
import { learnSection } from '@/lib/learn/proxy-rules';
import { newsletterSection } from '@/lib/newsletter/proxy-rules';
import { packagesSection } from '@/lib/packages/proxy-rules';
import type { Section } from '@/lib/proxy/rules';
import { workspaceSection } from '@/lib/workspace/proxy-rules';

/** Every section. No address is owned by two (`proxy-sections.spec.ts` checks it), so their order says nothing. */
export const SECTIONS: readonly Section[] = [
  interviewsSection,
  buildSection,
  learnSection,
  contributeSection,
  workspaceSection,
  packagesSection,
  findingsSection,
  newsletterSection,
  siteSection,
];
