'use client';

import { useEffect } from 'react';

import { reportPageError } from '@/components/workspace/shell/try-again';

/**
 * The insight modal could not read its post. A boundary here keeps the root one (header and "try again") from being
 * drawn in the modal's slot after the footer; instead the browser loads the address in full, which opens the post's
 * own page (`/insights/[id]`) with its own read and boundary. What it caught is reported once for the server's log.
 */
export default function ModalError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    reportPageError(error);
    globalThis.location?.assign(globalThis.location.href);
  }, [error]);
  return null;
}
