import { NewsletterAnswer } from './newsletter';
import { A, B, type LegalSection, List } from '@/components/layout/legal-page';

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
        <B>How you first came here</B>: one cookie, gr_ft, for 30 days. It keeps the tag of the post you followed, or
        the site or the campaign you came from, the page you opened and when, so we know which posts bring people. That
        page can be one that names you, such as your own profile. If your browser sends a privacy signal (Global Privacy
        Control or Do Not Track), we set no such cookie, and the post&apos;s tag and the time stay in the open tab until
        you close it. The tab sends them to us when you sign in, connect an agent or a key, or check a badge, to count
        what the post led to; for that, your sign-in session holds the random number of your sign-up&apos;s count for 10
        minutes. The visit itself is still recorded, as described under <A href="#visitors">Visiting the site</A>, and a
        cookie set before you turned the signal on stays until it ends. You can delete or block the cookie in your
        browser, and the site works the same.
      </li>
      <li>
        <B>Analytics</B>: Google Analytics cookies, which tell repeat visits apart.
      </li>
      <li>
        <B>In your browser only</B>: your theme, which post links have already been counted in this tab and when,
        whether the tab&apos;s first page was counted, that you were signed out then (until you sign in) and, for
        Contribute, a few details for the open tab, such as a step to finish after you grant GitHub access, how the
        tab&apos;s visit began, and the last link to Contribute you followed and the first site or campaign that brought
        you (for 30 days, to count a connect)
        <NewsletterAnswer />.
      </li>
    </List>
  ),
};
