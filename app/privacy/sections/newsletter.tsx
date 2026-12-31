import { type LegalSection, P } from '@/components/layout/legal-page';
import { newsletterAudience, visitReportsOn } from '@/lib/env.public';

/** The tab keeps a tag with its time, and so has one to send, only while the site is built to report visits. */
const FormTag = () =>
  visitReportsOn('visits') &&
  ' If you came to us by such a link and subscribe, the tab sends us that tag with the form, so that we can count what the post or the issue led to.';

/** Shown only while the site offers the weekly email (`app/privacy/page.tsx`). */
export const NEWSLETTER: LegalSection = {
  id: 'newsletter',
  title: 'The weekly email',
  body: (
    <P>
      When you subscribe, we store your email address, when you subscribed and from which part of the site, and your
      GitHub login if you were signed in, or once you open the form or Settings signed in with that same address
      verified. If you typed the address, we send it one email with a link to confirm. An address that is not confirmed
      in 7 days is deleted from our database within a day after. We use the address to send the weekly email, and to see
      that our other emails need not offer it to you at that address. Every issue has an unsubscribe link, and your mail
      app&apos;s own unsubscribe button works too. After you unsubscribe we keep the address for 7 days, so that you can
      undo it, and delete it from our database within a day after; what stays is a record with no address that says a
      subscription ended. For up to 31 days after we wrote to an address, or after it left, we keep a hash of it (a code
      made from the address with a secret key: it does not show the address, but we can recognise the address by it),
      and your GitHub login beside it if we have it. The hash is there so that nobody can make us write to the address
      again and our other emails do not offer you the weekly email there, and the login so that removing your account
      ends the hash at once. If you left the weekly email, or we ended it, for example because your mailbox refused it,
      we also use the address, the hash and the login to find the email addresses you follow packages at, even one you
      never gave the weekly email. Beside each we note that we do not offer you the weekly email there. The note says
      nothing else, and is deleted together with that address. If you begin to follow packages after those days, or
      after we deleted you from the list because you asked us to, we no longer know that you left, and our monthly email
      about those packages may offer you the weekly email again, each time until you subscribe. Our backups keep a copy
      of the database for up to 6 months and are then deleted; if we ever restore from a backup, then before we send
      again we apply the unsubscribes we have a record of. We do not record whether you open an email. A link in an
      issue carries a short tag that tells us which issue a visit came from, as the links in our posts do.
      <FormTag /> Basis: your consent (Article 6(1)(a)), which you can withdraw at any time by unsubscribing.
    </P>
  ),
};

/** The weekly email's words under "Cookies": what the browser's own storage keeps of it. */
export const NewsletterAnswer = () =>
  newsletterAudience() === 'off' ? null : 'whether you answered the question about the weekly email, ';
