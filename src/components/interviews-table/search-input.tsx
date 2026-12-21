import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';

import { useTranslations } from 'next-intl';

import { Input } from '@/components/ui/input';
import { MAX_SEARCH_LENGTH } from '@/lib/validators/interview';

const DELAY_MS = 300;

type SearchInputProps = {
  value: string;
  /** Called when the user stops typing. */
  onChange: (value: string) => void;
};

export const SearchInput = ({ value, onChange }: SearchInputProps) => {
  const t = useTranslations('interviews');
  const [text, setText] = useState(value);
  const [previousValue, setPreviousValue] = useState(value);

  // Cleared from outside, like the link of the sidebar does.
  if (value !== previousValue) {
    setPreviousValue(value);
    if (!value) setText('');
  }

  useEffect(() => {
    const search = text.trim();
    if (search === value) return;
    const timeout = setTimeout(() => onChange(search), DELAY_MS);
    return () => clearTimeout(timeout);
  }, [text, value, onChange]);

  return (
    <div className='relative w-full md:w-64'>
      <Search
        aria-hidden='true'
        className='absolute top-3 left-3 size-4 text-muted-foreground'
      />
      <Input
        type='search'
        aria-label={t('search')}
        placeholder={t('search')}
        maxLength={MAX_SEARCH_LENGTH}
        value={text}
        onChange={(evt) => setText(evt.target.value)}
        className='bg-muted pl-9'
      />
    </div>
  );
};
