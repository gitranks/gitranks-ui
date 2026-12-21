'use client';

import { Header } from '@/components/layout/header/header';
import { SiteError } from '@/components/workspace/shell/try-again';

/**
 * A page that threw while it rendered, where no nearer `error.tsx` caught it (rankings, profiles, organizations,
 * repositories, packages, Build, Interviews and the rest): the site's header, then "try again". It replaces the page's
 * own layouts, so it draws the header itself. `notFound()` and redirects never reach it.
 */
export default function RootError(props: {
  error: Error & { digest?: string };
  reset: () => void;
  retry?: () => void;
}) {
  return (
    <>
      <Header />
      <SiteError {...props} />
    </>
  );
}
