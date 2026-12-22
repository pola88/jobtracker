import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';

import { NextIntlClientProvider } from 'next-intl';

import en from '@/../messages/en.json';
import { mapInterviewToExportDTO } from '@/lib/validators/interview-export';
import {
  buildInterviewNoteRecord,
  buildInterviewRecord,
  buildInterviewStepRecord,
} from '@/test-utils/prisma-fixtures';

import { useExportRows } from './use-export-rows';

const wrapper = ({ children }: { children: ReactNode }) => (
  <NextIntlClientProvider locale='en' messages={en}>
    {children}
  </NextIntlClientProvider>
);

it('has a header for every column, and the steps and notes as text', () => {
  const { result } = renderHook(() => useExportRows(), { wrapper });
  const interview = mapInterviewToExportDTO({
    ...buildInterviewRecord({ source: 'LinkedIn' }),
    steps: [
      buildInterviewStepRecord({
        scheduledAt: new Date(2024, 2, 5, 15),
        notes: 'With Laura',
      }),
      buildInterviewStepRecord({ scheduledAt: null, title: 'Offer' }),
    ],
    notes: [buildInterviewNoteRecord()],
  });

  const [headers, row] = result.current([interview]);

  expect(row).toHaveLength(headers.length);
  expect(
    Object.fromEntries(headers.map((key, i) => [key, row[i]])),
  ).toMatchObject({
    Company: 'Acme',
    Status: 'Active',
    Source: 'LinkedIn',
    Min: 50000.5,
    Process:
      '2024-03-05 15:00 · Technical interview · Scheduled · With Laura\nOffer · Scheduled',
    Notes: '2024-01-15 · Great call',
  });
});

it('leaves out the application date of a saved one', () => {
  const { result } = renderHook(() => useExportRows(), { wrapper });
  const [headers, row] = result.current([
    mapInterviewToExportDTO({
      ...buildInterviewRecord({ status: 'saved' }),
      steps: [],
      notes: [],
    }),
  ]);

  expect(row[headers.indexOf('Application Date')]).toBeNull();
});
