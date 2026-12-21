import 'server-only';

import { connection } from 'next/server';
import { cache } from 'react';

import { ContributeNewestMergedDocument } from './graphql/landing-proof.generated';
import { type ContributeMergedPrRead, type LandingProofPr, landingProofPrsOf } from './landing-proof';
import { contributeLedgerOpen } from './ledger-gate';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import type DocumentNode from '@/types/typed-document-node';

/** How long the landing waits for its proof and for the ledger's answer: a slower one draws the page without it. */
export const LANDING_PROOF_TIMEOUT_MS = 1_500;

const NewestMergedDocument = ContributeNewestMergedDocument as unknown as DocumentNode<
  { contributeNewestMerged: ContributeMergedPrRead[] | null },
  Record<string, never>
>;

/**
 * The landing's proof, or null when the read failed or took longer than `LANDING_PROOF_TIMEOUT_MS`: the landing then
 * leaves the card and the rows out. Read once per request. It is started before the page reads the session, and a
 * signed request reads the clock, so `connection()` keeps it out of any prerender first.
 */
export const loadLandingProof = cache(async (): Promise<LandingProofPr[] | null> => {
  await connection();
  try {
    const { contributeNewestMerged } = await graphqlDirect(NewestMergedDocument, undefined, {
      source: 'ssr',
      signal: AbortSignal.timeout(LANDING_PROOF_TIMEOUT_MS),
    });
    return landingProofPrsOf(contributeNewestMerged);
  } catch {
    return null;
  }
});

/**
 * Whether "Merged through GitRanks" links the public ledger: asked beside the proof, with the same time limit. A slow
 * or failed answer is closed (the heading then stands alone). Kept out of any prerender, as the proof is: it reads the
 * clock.
 */
export const loadLandingLedgerOpen = cache(async (): Promise<boolean> => {
  await connection();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<false>((resolve) => {
    timer = setTimeout(() => resolve(false), LANDING_PROOF_TIMEOUT_MS);
  });
  try {
    return await Promise.race([contributeLedgerOpen(Date.now()).catch(() => false), late]);
  } finally {
    clearTimeout(timer);
  }
});
