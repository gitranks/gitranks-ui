import { GOOGLE_ANALYTICS_UNTIL } from '../privacy-updated';
import { type LegalSection, List } from '@/components/layout/legal-page';

export const RECIPIENTS: LegalSection = {
  id: 'recipients',
  title: 'Who receives data',
  body: (
    <List>
      <li>The public, for profiles, rankings, badges and posts, as described above.</li>
      <li>
        Service providers that process data for us. These currently include Cloudflare (network, security, analytics,
        email routing), Hetzner (hosting), Google (sending our emails, and the analytics collected until{' '}
        {GOOGLE_ANALYTICS_UNTIL}), Telegram (notifications to us) and our AI providers.
      </li>
      <li>GitHub, when we read public data and check stars, and when Contribute acts for you.</li>
      <li>
        The AI provider whose key you connect to Contribute (currently Anthropic), under your own account with it.
      </li>
      <li>Our professional advisers, and authorities where the law requires.</li>
      <li>Someone who takes over GitRanks, if the business is transferred.</li>
    </List>
  ),
};
