'use client';

import { Check } from 'lucide-react';
import { useSyncExternalStore } from 'react';

import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { noSubscribe } from '@/lib/learn/no-subscribe';
import type { ZoneChoice } from '@/lib/learn/settings';

/**
 * The time zone's list: a search, and the cities with their offsets, the device's first and marked, the one in use
 * checked. Picking one calls `onPick` with its zone.
 */
export function ZoneChoices({
  choices,
  selected,
  onPick,
}: {
  choices: readonly ZoneChoice[];
  selected: string;
  onPick: (zone: string) => void;
}) {
  const inBrowser = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
  return (
    // Search the cities and the zones' names, not the values that keep items apart.
    <Command
      filter={(_, search, keywords) =>
        keywords?.join(' ').toLowerCase().includes(search.toLowerCase().trim()) ? 1 : 0
      }
    >
      <CommandInput placeholder="Search a city" aria-label="Search a city" />
      <CommandList>
        {/* Counted once the list is in the browser: the server's render would say none before the items count. */}
        {inBrowser ? <CommandEmpty>No city found.</CommandEmpty> : null}
        {choices.map((choice) => (
          <CommandItem
            key={choice.zone}
            value={choice.zone}
            keywords={[choice.label, choice.zone.replace(/_/g, ' ')]}
            onSelect={() => onPick(choice.zone)}
            data-zone={choice.zone}
          >
            <span className="truncate">
              {choice.label}
              {choice.device ? <span className="text-muted-foreground"> · from your device</span> : null}
            </span>
            {choice.zone === selected ? <Check className="ml-auto" aria-label="Selected" /> : null}
          </CommandItem>
        ))}
      </CommandList>
    </Command>
  );
}
