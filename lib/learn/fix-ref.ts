import { type PrRef, parsePrLink } from '@/lib/workspace/pull-request/pr-feedback';

/** A pull request from its address's three segments; null for anything that cannot name one. */
export function fixRefOf(owner: string, repo: string, number: string): PrRef | null {
  const pr = parsePrLink(`${owner}/${repo}#${number}`);
  return pr && String(pr.number) === number ? pr : null;
}

/** The pull request as the API's `LearnFixRef` takes it. */
export const fixRefInputOf = ({ nameWithOwner, number }: PrRef) => {
  const [owner = '', repo = ''] = nameWithOwner.split('/');
  return { owner, repo, number };
};
