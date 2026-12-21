import { render } from '@testing-library/react';
import type { ReactElement } from 'react';

import { NextIntlClientProvider } from 'next-intl';

import messages from '@/../messages/en.json';

/** Renders a component with the English messages. */
export const renderWithIntl = (ui: ReactElement) =>
  render(
    <NextIntlClientProvider locale='en' messages={messages}>
      {ui}
    </NextIntlClientProvider>,
  );
