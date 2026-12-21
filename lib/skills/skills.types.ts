import type {
  SkillsBriefFieldsFragment,
  SkillsFixesFieldsFragment,
  SkillsMineFieldsFragment,
  SkillsPageFieldsFragment,
} from './graphql/skills.generated';

/*
 * A person's Skills page (what they proved with GitRanks Contribute, GitRanks Learn and GitRanks Build) as the site
 * keeps it, and the answers of the site's own routes. What the API answers is typed in `graphql/skills.generated`.
 */

/** A page as the site keeps it. `built`: the projects built, the one built last first; left out when there is none. */
export type SkillsPage = Omit<SkillsPageFieldsFragment, 'built'> & Partial<Pick<SkillsPageFieldsFragment, 'built'>>;

/** The owner's own view of their page, whatever its state, with the page as the site keeps it. */
export type SkillsMine = Omit<SkillsMineFieldsFragment, 'page'> & { page: SkillsPage | null };

/** The browser's read of a person's numbers: null without a public page. */
export type SkillsBriefAnswer = { brief: SkillsBriefFieldsFragment | null };

/** The browser's read of the next fixes: null when they cannot be read. */
export type SkillsFixesAnswer = { fixes: SkillsFixesFieldsFragment | null };

/** The owner's view as the browser reads it: null signed out (`signedOut`) or when it cannot be read. */
export type SkillsMineAnswer = { mine: SkillsMine | null; signedOut: boolean };

/** The owner's tab: whether it carries "New". */
export type SkillsTabAnswer = { tabNew: boolean };

/** What "Hide this page" or "Show it to everyone" did: the owner's view after it, or why it did not happen. */
export type SkillsHiddenResult = { ok: true; mine: SkillsMine | null } | { ok: false; error: 'SIGNED_OUT' | 'FAILED' };
