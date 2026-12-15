import { ShareProfileButton } from './share-profile-button';
import { shareCardOptionsOf } from '@/lib/profile-share/share-card';
import { loadShareCardFacts } from '@/lib/profile-share/share-card.data';

/**
 * Share, under a profile's other buttons on every tab: for any visitor, signed in or not. Nothing for a profile with
 * no picture to share, and until its facts can be read.
 */
export async function ShareProfile({ login }: { login: string }) {
  const { facts } = await loadShareCardFacts(login);
  const options = facts ? shareCardOptionsOf(facts) : [];
  return options.length ? <ShareProfileButton login={login} options={options} /> : null;
}
