import { cacheLife, cacheTag } from 'next/cache';

import { LayoutLeftColumn } from '../components/layout-left-column';
import { SkillsLoginColumn } from '../components/skills-missing-screen';
import { SkillsOwnerProvider } from '../components/skills-owner';
import { fetchProfilePageOverview } from '@/graphql/helpers/fetch-profile-page-overview';
import { profileCacheTag } from '@/lib/profile/profile-refresh';
import { loadShareCardFacts } from '@/lib/profile-share/share-card.data';
import { loginFromPath } from '@/lib/routing/login-from-path';

/**
 * The profile's left column around the Skills tab, public or not: a not-found page gets no params, so the column is
 * drawn here, around the page and its "not found" alike. A hidden page's owner sees the column every other tab shows,
 * and hiding or showing the page changes the tab's content alone, with the owner's view kept above the page and its
 * "not found" so it goes on to the one that takes the other's place. It holds only the public profile, the same for
 * everyone, kept under the person's tag; a login with no profile here keeps its avatar and login.
 */
export default async function SkillsLayout({ children, params }: LayoutProps<'/profile/[login]/skills'>) {
  'use cache';
  const { login } = await params;
  cacheTag(profileCacheTag(login));

  const [user, { failed }] = await Promise.all([fetchProfilePageOverview(login), loadShareCardFacts(login)]);
  // A column drawn without its Share button, because the read failed, is kept briefly so the button comes back soon.
  if (failed) {
    cacheLife('minutes');
  } else {
    cacheLife('hours');
  }
  const content = <SkillsOwnerProvider login={loginFromPath(login)}>{children}</SkillsOwnerProvider>;
  if (!user) return <SkillsLoginColumn login={loginFromPath(login)}>{content}</SkillsLoginColumn>;
  return <LayoutLeftColumn user={user}>{content}</LayoutLeftColumn>;
}
