import { B, type LegalSection, List } from '@/components/layout/legal-page';

export const COOKIES: LegalSection = {
  id: 'cookies',
  title: 'Cookies',
  body: (
    <List>
      <li>
        <B>Needed for the site</B>: the sign-in session, a cookie that tells the page you&apos;re signed in, short-lived
        security cookies during sign-in, and Cloudflare&apos;s security cookies.
      </li>
      <li>
        <B>Seeing an issue in full</B>: when you press &quot;See the full issue&quot; before you sign in, one cookie,
        for 10 minutes, carries the press through the GitHub sign-in, so the issue shows in full when you return.
      </li>
      <li>
        <B>Preferences</B>: one cookie, gr_last_bar, that keeps which bar you saw last, Learn&apos;s or
        Contribute&apos;s, so Settings opens with the same one. It lasts a year and is renewed on each page that shows
        either bar.
      </li>
      <li>
        <B>Analytics</B>: Google Analytics cookies, which tell repeat visits apart.
      </li>
      <li>
        <B>In your browser only</B>: your theme, which post links have already been counted in this tab and, for
        Contribute, a few details for the open tab, such as a step to finish after you grant GitHub access, how the
        tab&apos;s visit began, and the last link to Contribute you followed and the first site or campaign that brought
        you (for 30 days, to count a connect).
      </li>
      <li>
        <B>A Telegram line you closed</B>: when you close the line under a page that links our Telegram channel, one
        entry, follow-prompt-closed, stays in this browser&apos;s local storage until you clear the site&apos;s data, so
        the line doesn&apos;t come back; it never leaves your browser.
      </li>
    </List>
  ),
};
