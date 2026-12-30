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
        <B>Analytics</B>: none. We count visits with Cloudflare Web Analytics, which sets no cookies and keeps nothing
        in your browser. Until 31 December 2026 the site used Google Analytics; the cookies it left are removed when you
        next open the site.
      </li>
      <li>
        <B>In your browser only</B>: your theme, which post links have already been counted in this tab and, for
        Contribute, a few details for the open tab, such as a step to finish after you grant GitHub access, how the
        tab&apos;s visit began, the last link to Contribute you followed, which setup steps were counted, and whether
        you visit from Europe.
      </li>
      <li>
        <B>Longer than the tab, outside Europe only</B>: the last link to Contribute you followed and the first site or
        campaign that brought you (for 30 days, to count a connect), and which setup steps were counted. In the EU,
        Iceland, Liechtenstein, Norway, Switzerland and the UK, and where we can&apos;t tell the country, nothing we
        keep in your browser to learn what brings people here outlives the open tab.
      </li>
    </List>
  ),
};
