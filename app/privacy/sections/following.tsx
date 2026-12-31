import { A, type LegalSection, P } from '@/components/layout/legal-page';
import { hasFollowPrompts } from '@/lib/shell/follow-prompt';

/** That an update may link our Telegram channel, with the section on it (`message-links.tsx`). */
const LinkNote = () =>
  hasFollowPrompts() && (
    <>
      , which may end with a link to our other updates (see{' '}
      <A href="#message-links">Links at the end of our messages</A>)
    </>
  );

export const FOLLOWING: LegalSection = {
  id: 'following',
  title: 'Following a package',
  body: (
    <>
      <P>
        When you follow a package, we store where to send its updates (your email address, or the Telegram or WhatsApp
        chat you follow it from), the packages you follow and which updates you asked for about each one. Following by
        email needs a GitHub sign-in, and we use only the email address GitHub has verified for your account. We use
        what you gave us only to send the updates you asked for
        <LinkNote />; every email lets you unfollow, and so does the chat. A follow you unfollow is deleted 7 days later
        (until then you can undo it), and an email address is deleted once it follows nothing. Basis: contract (Article
        6(1)(b)), to provide what you ask for.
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
