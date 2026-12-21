'use client';

import { Mail, MessageCircle, Send } from 'lucide-react';
import type { ReactNode } from 'react';

import type { FollowChannel } from '@/lib/follow/follow.types';

export const CHANNEL_ICONS: Record<FollowChannel, ReactNode> = {
  email: <Mail aria-hidden className="size-4" />,
  telegram: <Send aria-hidden className="size-4" />,
  whatsapp: <MessageCircle aria-hidden className="size-4" />,
};
