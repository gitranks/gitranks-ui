'use client';

import { type CSSProperties, useEffect, useRef, useState } from 'react';

import {
  COMPANY_LOGO_LOOK,
  type CompanyLogoSize,
  companyLetterOf,
  companyLogoSrcOf,
} from '@/lib/interviews/company-logo';
import type { InterviewCompanyRefFieldsFragment } from '@/lib/interviews/graphql/public.generated';
import { cn } from '@/lib/utils';

/**
 * A company's logo before its name: its picture on a muted square with a thin border, a light one in dark too so a
 * dark glyph stays seen (`logo-square`); with no logo,
 * its first letter in the same square. A file that does not load (taken down since, or a failed read) draws the
 * letter too, never an empty square. It only marks the name beside it, so screen readers skip it. `lazy`: its file is
 * read once the logo is near the screen, for a logo the page may never show.
 */
export function CompanyLogo({
  company,
  size,
  lazy = false,
  className,
}: Readonly<{
  company: InterviewCompanyRefFieldsFragment;
  size: CompanyLogoSize;
  lazy?: boolean;
  className?: string;
}>) {
  const { radius, letter } = COMPANY_LOGO_LOOK[size];
  const square: CSSProperties = { width: size, height: size, borderRadius: radius };
  const src = companyLogoSrcOf(company, size);
  const [failed, setFailed] = useState(false);
  const picture = useRef<HTMLImageElement>(null);

  // A file that failed before the page came alive fired its error with no one listening: read it once on mount.
  useEffect(() => {
    const image = picture.current;
    if (image?.complete && image.naturalWidth === 0) setFailed(true);
  }, []);

  if (src && !failed) {
    return (
      <img
        ref={picture}
        src={src}
        alt=""
        aria-hidden="true"
        width={size}
        height={size}
        decoding="async"
        loading={lazy ? 'lazy' : undefined}
        data-company-logo={company.slug}
        onError={() => setFailed(true)}
        style={square}
        className={cn('inline-block shrink-0 bg-logo-square object-cover align-middle ring-1 ring-border', className)}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      data-company-logo={company.slug}
      data-company-letter=""
      style={{ ...square, fontSize: letter }}
      className={cn(
        'inline-flex shrink-0 items-center justify-center bg-muted align-middle font-semibold leading-none text-muted-foreground ring-1 ring-border',
        className,
      )}
    >
      {companyLetterOf(company.name)}
    </span>
  );
}
