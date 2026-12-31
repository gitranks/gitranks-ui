import { A, B, type LegalSection, List, P } from '@/components/layout/legal-page';

export const DEVELOPERS: LegalSection = {
  id: 'developers',
  title: 'Developers on GitRanks',
  body: (
    <>
      <P>
        GitRanks ranks GitHub accounts by their public activity. This section is for the people behind those accounts,
        whether or not they use GitRanks. It is the information GDPR Article 14 requires.
      </P>
      <List>
        <li>
          <B>What we use</B>: what a GitHub account shows publicly. That includes the username, name, avatar, bio,
          company, location, website, the email address and social accounts shown on the profile, organizations,
          followers, public repositories and their stars, contributions to public repositories (commits, pull requests,
          lines changed), and stars given. We also use what we work out from these: the country, the languages, scores,
          ranks, tiers and how they change over time.
        </li>
        <li>
          <B>Sources</B>: GitHub, through its public API and public archives of GitHub activity.
        </li>
        <li>
          <B>Purpose and basis</B>: to publish rankings, profiles, badges and statistics about open-source work, and to
          post highlights about them on social networks. Basis: legitimate interests (Article 6(1)(f)). These are ours
          in running GitRanks, developers&apos; in having their public work recognised, and the public&apos;s in finding
          it.
        </li>
        <li>
          <B>Fair rankings</B>: we check for stars that look bought or exchanged. Where we find them, we may leave them
          out of an account&apos;s score and hold its rank until it is reviewed. Basis: legitimate interests, in
          rankings that can be trusted.
        </li>
        <li>
          <B>Automated ranking</B>: scores, ranks and tiers are computed automatically from public data. They have no
          legal or similarly significant effect on you.
        </li>
        <li>
          <B>Recipients</B>: everyone. Profiles, rankings and badges are public web pages that search engines index, and
          our posts on social networks, messengers and video sites may name an account, show its picture and name the
          social handles its profile links to. Also our service providers (see{' '}
          <A href="#recipients">Who receives data</A>).
        </li>
        <li>
          <B>Retention</B>: while the account is public on GitHub. An account GitHub no longer returns is removed after
          a while. You can have your data removed at any time (see <A href="#removal">Removing your data</A>).
        </li>
        <li>
          <B>Not informed directly</B>: GitRanks describes millions of public accounts. Writing to each would mean
          unsolicited email and a disproportionate effort (Article 14(5)(b)), so we publish this information here
          instead.
        </li>
      </List>
    </>
  ),
};
