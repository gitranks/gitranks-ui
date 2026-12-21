'use client';

import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useState, useTransition } from 'react';

import { BudgetFields } from './budget-fields';
import { ModelFields } from './model-fields';
import { PullRequestFields } from './pull-request-fields';
import type { DraftForm } from './settings-fields';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/workspace/ui/primitives';
import { cn } from '@/lib/utils';
import { contributeErrorMessage } from '@/lib/workspace/errors';
import type {
  ContributeLimitsFieldsFragment,
  ContributeSettingsFieldsFragment,
} from '@/lib/workspace/graphql/overview.generated';
import { saveContributeSettings } from '@/lib/workspace/settings/key-settings.actions';
import {
  type Draft,
  draftOf,
  PAGES,
  pagePatchOf,
  type SettingsFormPage,
} from '@/lib/workspace/settings/settings-draft';

/**
 * One settings page's form: budget and pacing, or the model and effort (the Agent tab's), or the pull request limits
 * (Settings'). What most people change up front, the rest folded with its values shown, and one Save for the page,
 * which goes back to `back` once saved. `limits` shows an open PR limit set for the account in place of that setting.
 */
export function SettingsForm({
  settings,
  page,
  limits,
  back,
}: {
  settings: ContributeSettingsFieldsFragment;
  page: SettingsFormPage;
  limits?: ContributeLimitsFieldsFragment | null;
  /** Where Save goes once it went through, and its name in the line beside Save. */
  back: { href: Route; label: string };
}) {
  const router = useRouter();
  const id = useId();
  const [draft, setDraft] = useState<Draft>(() => draftOf(settings));
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [folded, setFolded] = useState(true);
  const [pending, startTransition] = useTransition();

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((current) => ({ ...current, [key]: value }));

  // A link to a folded field ("Attempts at a time in Settings") arrives with the fold open.
  useEffect(() => {
    if (window.location.hash === '#more-limits') setFolded(false);
  }, []);

  const save = () => {
    const built = pagePatchOf(page, draft);
    if ('invalid' in built) {
      // A field that is folded away opens, so the user sees what to fix.
      if ((PAGES[page].folded as readonly string[]).includes(built.invalid)) setFolded(false);
      setStatus({ ok: false, text: `${built.invalid}: enter a number.` });
      return;
    }
    startTransition(async () => {
      const result = await saveContributeSettings(built.patch);
      if (result.ok) {
        setDraft(draftOf(result.data));
        setStatus({ ok: true, text: 'Saved.' });
        router.push(back.href);
        router.refresh();
      } else {
        // The server may refuse a folded field (an attempt cap above a cap that is set): show it.
        if (result.error === 'INVALID') setFolded(false);
        setStatus({ ok: false, text: contributeErrorMessage(result.error, result.message) });
      }
    });
  };

  const field = (key: keyof Draft) => `${id}-${key}`;
  const form: DraftForm = { id, draft, set, field };
  const toggle = () => setFolded(!folded);

  return (
    <Panel id={page === 'budget' ? 'limits' : page === 'model' ? 'agent' : 'pull-requests'}>
      {page === 'budget' ? (
        <BudgetFields form={form} open={!folded} onToggle={toggle} />
      ) : page === 'model' ? (
        <ModelFields form={form} open={!folded} onToggle={toggle} />
      ) : (
        <PullRequestFields form={form} limits={limits} />
      )}

      <div className="flex flex-wrap items-center gap-3 border-t pt-4">
        <Button type="button" size="lg" onClick={save} disabled={pending} className="px-5 font-semibold">
          {pending ? 'Saving…' : 'Save'}
        </Button>
        {status ? null : (
          <span className="text-sm text-muted-foreground" data-save-back="">
            Saving takes you back to {back.label}.
          </span>
        )}
        {status ? (
          <span
            role={status.ok ? 'status' : 'alert'}
            className={cn('text-sm', status.ok ? 'text-positive' : 'text-destructive')}
          >
            {status.text}
          </span>
        ) : null}
      </div>
    </Panel>
  );
}
