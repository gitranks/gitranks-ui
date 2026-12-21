'use client';

import type { Ref } from 'react';

/** The page's column: Build's reading width. */
export const MINE_MAIN_CLASS = 'mx-auto flex w-full max-w-[860px] flex-col gap-8 px-4 pt-6 pb-16 sm:gap-10 sm:pt-8';

/** The page's title and its line, in every state. */
export function MineHead({ titleRef }: { titleRef?: Ref<HTMLHeadingElement> }) {
  return (
    <div className="flex flex-col gap-2">
      <h1 ref={titleRef} tabIndex={-1} className="m-0 text-3xl font-bold tracking-tight outline-none">
        My builds
      </h1>
      <p className="m-0 text-base leading-relaxed">
        Every project you started, with where it stands. Only you see this page.
      </p>
    </div>
  );
}
