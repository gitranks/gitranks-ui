import { type LegalSection, P } from '@/components/layout/legal-page';
import { newsletterAudience } from '@/lib/env.public';

/** Shown only while the site offers the weekly email (`app/privacy/page.tsx`). */
export const NEWSLETTER: LegalSection = {
  id: 'newsletter',
  title: 'The weekly email',
  body: (
    <P>
      When you subscribe, we store your email address, when you subscribed and from which part of the site, and your
      GitHub login if you were signed in, or once you open the form or Settings signed in with that same address
      verified. If you typed the address, we send it one email with a link to confirm. An address that is not confirmed
      in 7 days is deleted from our database within a day after. We use the address only to send the weekly email. Every
      issue has an unsubscribe link, and your mail app&apos;s own unsubscribe button works too. After you unsubscribe we
      keep the address for 7 days, so that you can undo it, and delete it from our database within a day after; what
      stays is a record with no address that says a subscription ended. For up to 31 days after we wrote to an address,
      or after it left, we keep a hash of it, only so that nobody can make us write to it again, and your GitHub login
      beside it if we have it, so that removing your account ends the hash at once. Our backups keep a copy of the
      database for up to 6 months and are then deleted; if we ever restore from a backup, then before we send again we
      apply the unsubscribes we have a record of. We do not record whether you open an email. A link in an issue carries
      a short tag that tells us which issue a visit came from, as the links in our posts do. Basis: your consent
      (Article 6(1)(a)), which you can withdraw at any time by unsubscribing.
    </P>
  ),
};

/** The weekly email's words under "Cookies": what the browser's own storage keeps of it. */
export const NewsletterAnswer = () =>
  newsletterAudience() === 'off' ? null : ', and whether you answered the question about the weekly email';
