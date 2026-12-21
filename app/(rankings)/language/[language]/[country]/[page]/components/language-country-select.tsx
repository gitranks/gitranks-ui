'use client';

import { useParams, usePathname, useRouter } from 'next/navigation';
import { type FC, useTransition } from 'react';

import { useReportPendingNavigation } from '@/components/navigation-progress/navigation-progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getLanguageRankingPath } from '@/lib/rankings/get-language-ranking-path';

type LanguageCountrySelectProps = {
  countries: string[];
  value?: string;
};

export const LanguageCountrySelect: FC<LanguageCountrySelectProps> = ({ value, countries }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { orderBy, language } = useParams();
  const [isPending, startTransition] = useTransition();
  useReportPendingNavigation(isPending);

  const isSummaryPage = pathname.startsWith('/languages/');

  const onValueChange = (newValue: string) => {
    startTransition(() => {
      if (isSummaryPage) {
        router.push(`/languages/${newValue}/${orderBy}/1`);
      } else {
        router.push(getLanguageRankingPath(String(language), newValue));
      }
    });
  };

  return (
    <div className="text-sm flex flex-col gap-1">
      Country:
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger className="w-[180px]" size="sm">
          <SelectValue placeholder="Select a country" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="global">Global</SelectItem>
          {countries.map((country) => (
            <SelectItem key={country} value={country}>
              {country}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
