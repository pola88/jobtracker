import { useTransition } from 'react';

import { type Locale, useLocale, useTranslations } from 'next-intl';

import { usePathname, useRouter } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';

import { ChoiceGroup } from '../choice-group';

/** Each language is written in itself, so anyone can find theirs. */
const LANGUAGE_NAMES: Record<Locale, string> = { en: 'English', es: 'Español' };

/** Changes at once: the language is part of the URL, and a cookie keeps it. */
export const LanguageChoice = () => {
  const t = useTranslations('settings.profile');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();

  return (
    <ChoiceGroup
      name='language'
      label={t('language')}
      value={locale}
      onChange={(newLocale) =>
        startTransition(() => router.replace(pathname, { locale: newLocale }))
      }
      options={routing.locales.map((value) => ({
        value,
        label: LANGUAGE_NAMES[value],
      }))}
    />
  );
};
