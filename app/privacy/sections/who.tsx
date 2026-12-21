import { mail } from './mail';
import { A, type LegalSection, P } from '@/components/layout/legal-page';
import { OPERATOR_ADDRESS, OPERATOR_NAME } from '@/lib/legal';

export const WHO: LegalSection = {
  id: 'who',
  title: 'Who is responsible',
  body: (
    <>
      <P>
        GitRanks (gitranks.com) is run by {OPERATOR_NAME}, a sole trader in Ukraine, at {OPERATOR_ADDRESS}, the
        controller of the personal data described here. Contact for anything about your data: {mail}.
      </P>
      <P>
        This policy covers the GitRanks website, its badges and its posts on social networks. The GitRanks WhatsApp
        chatbot has <A href="/wa/privacy">its own privacy policy</A>.
      </P>
    </>
  ),
};
