import { A, B, type LegalSection, List } from '@/components/layout/legal-page';

export const ACCOUNTS: LegalSection = {
  id: 'accounts',
  title: 'Signing in',
  body: (
    <List>
      <li>
        <B>Sign in with GitHub</B>: we receive your GitHub username, account id, name, email address and avatar link.
        The basic sign-in lets us read your profile and email address when you sign in; we don&apos;t keep the access it
        grants, except briefly for the maintainers page (see <A href="#contribute">GitRanks Contribute</A>).
      </li>
      <li>
        <B>Sign in with your own token</B>: if you choose it, GitHub gives us a token that can act on your behalf. We
        use it only to read GitHub data for the refreshes you ask for, on your own GitHub limits. We keep the token
        until you remove your data. You can revoke it at any time in your GitHub settings, under Applications.
      </li>
      <li>
        <B>Refreshes</B>: when you ask for a refresh that needs a star on our repository, we check with GitHub at that
        moment whether you have starred it. We record the refreshes, star checks and repository updates you ask for, so
        the limits shown on the site can be applied.
      </li>
      <li>
        <B>Daily updates</B>: when you turn on daily updates of your profile, we record the repositories you pick and
        when you last visited GitRanks while signed in, since daily updates stay on for 7 days after your last visit. A
        profile on daily updates shows that its owner turned them on, which tells others the owner visited GitRanks in
        the last 7 days. Your picks are not shown to anyone.
      </li>
      <li>
        <B>Basis</B>: contract (Article 6(1)(b)), to provide what you ask for.
      </li>
    </List>
  ),
};
