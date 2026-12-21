import type { BadgeFormat, By, ContributorKey, EntityKind, Scheme, Scope, Theme, WallOrder } from './types';

/** Extras a shield can show after its value (spec §3.1); contributor keys for the contributors shield. */
export type ExtraKey =
  | 'top'
  | 'month'
  | 'goal'
  | 'of'
  | 'togo'
  | 'race'
  | 'count'
  | 'shared'
  | 'repos'
  | 'rank'
  | 'stars'
  | 'level'
  | ContributorKey;

/** Query parameters a badge reads besides the scheme, the logo and the label. */
export type BadgeOption = 'by' | 'scope' | 'language' | 'value' | 'order' | 'rows' | 'tiers' | 'size';

export type BadgeDefinition = {
  id: string;
  entity: EntityKind;
  format: BadgeFormat;
  /** Names the badge where it has no value to show ("not yet") and in alt text. */
  title: string;
  /** Allowed extras; "none" is always allowed. */
  extras: readonly ExtraKey[];
  /** The extra shown by default; left out silently when the entity has nothing to show for it. */
  defaultExtra: ExtraKey | null;
  /** The contributor keys the value can be (contributors shields). */
  values?: readonly ContributorKey[];
  options: readonly BadgeOption[];
  /** A fixed drawing size for cards and charts; walls grow with their rows. */
  size?: { width: number; height: number };
  /** The scheme a URL without `scheme` draws; Auto when left out. */
  defaultScheme?: Scheme;
};

export type BadgeParams = {
  /** The extra to show; `null` for none. */
  extra: ExtraKey | null;
  value: ContributorKey;
  logo: boolean;
  scheme: Scheme;
  /** Picked colours, both or neither. */
  colors: { left: string; right: string } | null;
  /** Pins one drawing of an Auto badge. */
  theme: Theme | null;
  /** Custom label text, trimmed and cut. */
  label: string | null;
  by: By;
  scope: Scope;
  language: string | null;
  size: 'social' | null;
  order: WallOrder;
  rows: number;
  tiers: boolean;
};
