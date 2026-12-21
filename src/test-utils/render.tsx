import { render } from '@testing-library/react';
import type { ReactElement } from 'react';

import { NextIntlClientProvider } from 'next-intl';

import en from '@/../messages/en.json';
import es from '@/../messages/es.json';

const MESSAGES = { en, es };

/** Renders a component with the messages of a locale, English by default. */
export const renderWithIntl = (
  ui: ReactElement,
  locale: keyof typeof MESSAGES = 'en',
) =>
  render(
    <NextIntlClientProvider locale={locale} messages={MESSAGES[locale]}>
      {ui}
    </NextIntlClientProvider>,
  );
