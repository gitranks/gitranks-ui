import { LANDING_PR_FOOTER } from '@/lib/contribute/landing-copy';

/** The footer a pull request ends with, as a maintainer reads it on GitHub: its links drawn as links, not followed. */
export function LandingPrFooter() {
  return LANDING_PR_FOOTER.map(({ before, link, after }, index) => (
    <span key={before}>
      {index ? <br /> : null}
      {before}
      {link ? <span className="text-link">{link}</span> : null}
      {after}
    </span>
  ));
}
