import { mail } from './mail';
import { B, type LegalSection, P } from '@/components/layout/legal-page';

export const RIGHTS: LegalSection = {
  id: 'rights',
  title: 'Your rights',
  body: (
    <>
      <P>
        Under the GDPR, the UK GDPR and Ukrainian law, you can ask for access to your data and a copy of it, and for its
        correction, deletion, restriction or portability.
      </P>
      <P>
        <B>Right to object.</B> Where we rely on legitimate interests, you can object at any time on grounds relating to
        your situation. To object to being ranked, have your data removed as described above.
      </P>
      <P>
        For anything else, write to {mail}. We reply within the time the law requires and may ask you to confirm that
        the account is yours. You can also complain to a data protection authority: in the EU, where you live or work or
        where the alleged infringement took place; in the UK, the ICO; in Ukraine, the Ukrainian Parliament Commissioner
        for Human Rights.
      </P>
    </>
  ),
};
