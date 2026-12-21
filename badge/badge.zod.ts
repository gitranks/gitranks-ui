import { z } from 'zod';

import { BadgeTemplateType } from './badge.types';
import { BadgeContext, BadgeCornerStyle, BadgeMeta, BadgeType } from './badge-options.types';
import { ThemeType } from './theme.types';
import { RankingType, UserRankProp } from '@/lib/rankings/ranking.types';

export const BadgeZodSchema = z.object({
  rankingType: z.enum(RankingType).default(RankingType.Star),
  template: z.enum(BadgeTemplateType).default(BadgeTemplateType.Medium),
  theme: z.enum(ThemeType).default(ThemeType.Light),
});

export const BadgeV2ZodSchema = z.object({
  ranking: z.enum(UserRankProp).default(UserRankProp.s),
  context: z.enum(BadgeContext).default(BadgeContext.Global),
  type: z.enum(BadgeType).default(BadgeType.Position),
  meta: z.enum(BadgeMeta).default(BadgeMeta.None),
  label: z.string().optional(),
  cornerStyle: z.enum(BadgeCornerStyle).default(BadgeCornerStyle.Rounded),
  labelBgColor: z
    .string()
    .regex(/^#([0-9A-F]{3}|[0-9A-F]{6})$/i)
    .optional(),
  valueBgColor: z
    .string()
    .regex(/^#([0-9A-F]{3}|[0-9A-F]{6})$/i)
    .optional(),
});

export type BadgeV2Params = z.infer<typeof BadgeV2ZodSchema>;

export type BadgeV2ServiceProps = {
  login: string;
  params: BadgeV2Params;
};
