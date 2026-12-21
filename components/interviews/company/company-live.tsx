'use client';

import { useEffect, useState } from 'react';

import { readInterviewsKeyWithin } from '../interviews-read';
import { CompanyView } from './company-view';
import { hasSessionHint } from '@/lib/auth/session-hint';
import { myPlansAtOf } from '@/lib/interviews/company';
import { INTERVIEWS_MY_HOME_MINE_PATH } from '@/lib/interviews/paths';
import type { InterviewCompanyPage, InterviewPlanRow } from '@/lib/interviews/types';

/**
 * A company's page as it lives in the browser. The page is the same for everyone; once it is up, a person with a
 * session reads their plans in progress (`/api/me/interviews/home`), and those at this company put the box on top and
 * the mark on their rows. A visitor asks for nothing. The public part (the plans, the facts, the company's pages) is
 * drawn at once and never waits for the person's read; the box and the marks come when it does. A read that fails
 * draws the page as for a visitor.
 */
export function CompanyLive({ page }: Readonly<{ page: InterviewCompanyPage }>) {
  const [mine, setMine] = useState<InterviewPlanRow[]>([]);
  const company = page.company.slug;

  useEffect(() => {
    if (!hasSessionHint(document.cookie)) {
      setMine([]);
      return;
    }
    let live = true;
    void readInterviewsKeyWithin(INTERVIEWS_MY_HOME_MINE_PATH, 'home').then((home) => {
      if (live) setMine(myPlansAtOf(home, company));
    });
    return () => {
      live = false;
    };
  }, [company]);

  return <CompanyView page={page} mine={mine} />;
}
