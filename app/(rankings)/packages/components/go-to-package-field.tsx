'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useId, useState, useTransition } from 'react';

import { packageNameOfInput } from './go-to-package';
import { useReportPendingNavigation } from '@/components/navigation-progress/navigation-progress';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { packagePath } from '@/lib/packages/package-paths';
import { DEFAULT_REGISTRY, REGISTRIES, type RegistryId } from '@/lib/packages/registries';

/**
 * "Go to a package": takes a package's name on the ranking's registry and opens its page. Its name is in the field's
 * placeholder and its `aria-label`, so it fits beside "Rank by". A name the registry would never take is refused here,
 * with a line saying so, before anything opens.
 */
export function GoToPackageField({ registry = DEFAULT_REGISTRY }: Readonly<{ registry?: RegistryId }>) {
  const { article, label, nameHint } = REGISTRIES[registry];
  const router = useRouter();
  const errorId = useId();
  const [value, setValue] = useState('');
  const [invalid, setInvalid] = useState(false);
  const [isPending, startTransition] = useTransition();
  useReportPendingNavigation(isPending);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = packageNameOfInput(value, registry);
    setInvalid(!name);
    if (name) {
      startTransition(() => router.push(packagePath(name, registry)));
    }
  };

  return (
    <form aria-label="Go to a package" className="flex w-full flex-col gap-1 text-sm sm:w-auto" onSubmit={onSubmit}>
      <div className="flex w-full gap-2 sm:w-96">
        <Input
          name="package"
          aria-label="Go to a package"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            if (invalid) setInvalid(false);
          }}
          placeholder={`Go to a package: ${nameHint}`}
          // The name is in the placeholder: on a phone it takes the small size, so it fits beside Go.
          className="max-md:placeholder:text-sm"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? errorId : undefined}
        />
        <Button type="submit" variant="outline" disabled={isPending}>
          Go
        </Button>
      </div>
      {invalid && (
        <p id={errorId} role="alert" className="text-xs text-destructive">
          {`That is not ${article} ${label} package name. Try one like ${nameHint}.`}
        </p>
      )}
    </form>
  );
}
