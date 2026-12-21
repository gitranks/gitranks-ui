import * as ledgerGql from './graphql/ledger.generated';
import type { ContributeLedger } from './ledger.types';
import type DocumentNode from '@/types/typed-document-node';

const doc = <TData>(document: unknown) => document as DocumentNode<TData, Record<string, never>>;

export const ContributeLedgerOpenDocument = doc<{ contributeLedgerOpen: boolean }>(
  ledgerGql.ContributeLedgerOpenDocument,
);

export const ContributeLedgerDocument = doc<{ contributeLedger: ContributeLedger | null }>(
  ledgerGql.ContributeLedgerDocument,
);
