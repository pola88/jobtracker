import { useTranslations } from 'next-intl';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { SORT_OPTIONS, type SortOption } from './use-interviews-page';

type SortSelectProps = {
  value: SortOption;
  onChange: (sort: SortOption) => void;
};

export const SortSelect = ({ value, onChange }: SortSelectProps) => {
  const t = useTranslations('interviews.sort');

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        aria-label={t('label')}
        className='h-9 w-auto shrink-0 gap-2 rounded-full font-semibold text-muted-foreground'
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {(Object.keys(SORT_OPTIONS) as SortOption[]).map((sort) => (
          <SelectItem key={sort} value={sort}>
            {t(sort)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
