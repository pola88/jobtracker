import { Search } from 'lucide-react';
import { FormEvent } from 'react';

import { useTranslations } from 'next-intl';

import { Input } from '@/components/ui/input';
import { useRouter } from '@/i18n/navigation';
import { MAX_SEARCH_LENGTH } from '@/lib/validators/interview';

const FIELD_NAME = 'q';

/** Opens the list of applications with the text already searched. */
export const TodaySearch = () => {
  const t = useTranslations('interviews');
  const router = useRouter();

  const handleSubmit = (evt: FormEvent<HTMLFormElement>) => {
    evt.preventDefault();
    const text = String(new FormData(evt.currentTarget).get(FIELD_NAME)).trim();
    if (text) router.push(`/interviews?q=${encodeURIComponent(text)}`);
  };

  return (
    <form
      role='search'
      onSubmit={handleSubmit}
      className='relative w-full md:w-64'
    >
      <Search
        aria-hidden='true'
        className='absolute top-3 left-3 size-4 text-muted-foreground'
      />
      <Input
        type='search'
        name={FIELD_NAME}
        aria-label={t('search')}
        placeholder={t('search')}
        maxLength={MAX_SEARCH_LENGTH}
        className='bg-muted pl-9'
      />
    </form>
  );
};
