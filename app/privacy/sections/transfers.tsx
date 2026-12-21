import { mail } from './mail';
import { type LegalSection, P } from '@/components/layout/legal-page';

export const TRANSFERS: LegalSection = {
  id: 'transfers',
  title: 'International transfers',
  body: (
    <P>
      Our servers are in the EU (Finland), and GitRanks is run from Ukraine. Some providers are in the United States.
      For them we rely on the EU-US Data Privacy Framework (and its UK extension) where the provider is certified, and
      otherwise on standard contractual clauses. Write to {mail} for a copy. Contribute sends data to the AI provider
      you connect, which may be outside the EU, at your request and under your own agreement with it.
    </P>
  ),
};
