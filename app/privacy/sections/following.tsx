import { A, type LegalSection, P } from '@/components/layout/legal-page';
import { newsletterAudience } from '@/lib/env.public';
import { hasFollowPrompts } from '@/lib/shell/follow-prompt';

/** That an update may link our Telegram channel, with the section on it (`message-links.tsx`). */
const LinkNote = () =>
  hasFollowPrompts() && (
    <>
      , which may end with a link to our other updates (see{' '}
      <A href="#message-links">Links at the end of our messages</A>)
    </>
  );

/** What we use a follow for: while the site offers the weekly email, also to see whom not to offer it to. */
const Use = () =>
  newsletterAudience() === 'off' ? (
    <>
      We use what you gave us only to send the updates you asked for
      <LinkNote />; every email lets you unfollow, and so does the chat.
    </>
  ) : (
    <>
      We use what you gave us to send the updates you asked for
      <LinkNote />. If you follow by email, we also check, by your address and your GitHub login, whether you get our
      weekly email at that address or have left it, so that we do not offer it to you then (see{' '}
      <A href="#newsletter">The weekly email</A>). Every email lets you unfollow, and so does the chat.
    </>
  );

/** The check is no part of what a follower asked for, so it has a basis of its own. */
const CheckBasis = () =>
  newsletterAudience() !== 'off' &&
  ' For the check against the weekly email: legitimate interests (Article 6(1)(f)), in not offering it to people who get it or have left it.';

export const FOLLOWING: LegalSection = {
  id: 'following',
  title: 'Following a package',
  body: (
    <>
      <P>
        When you follow a package, we store where to send its updates (your email address, or the Telegram or WhatsApp
        chat you follow it from), the packages you follow and which updates you asked for about each one. Following by
        email needs a GitHub sign-in, and we use only the email address GitHub has verified for your account. <Use /> A
        follow you unfollow is deleted 7 days later (until then you can undo it), and an email address is deleted once
        it follows nothing. Basis: contract (Article 6(1)(b)), to provide what you ask for.
        <CheckBasis />
      </P>
      <P>
        An email address you follow with, and a chat you choose to link, are tied to your GitRanks account, so you can
        see and manage those follows when signed in.
      </P>
      <P>
        When we feature an open-source project, we may write to its maintainer at the email address their public GitHub
        profile shows: one email before the feature and one after it. We use the address for nothing else. We delete it
        30 days after the second email, or 7 days after the maintainer opts out (the days let them undo it). Basis:
        legitimate interests, in telling maintainers before we feature their project and letting them say no.
      </P>
    </>
  ),
};
