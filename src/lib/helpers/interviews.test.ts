import {
  type InterviewListItemDTO,
  mapInterviewToDTO,
} from '@/lib/validators/interview';
import { buildInterviewRecord } from '@/test-utils/prisma-fixtures';

import { getDaysWithoutNews, shouldSuggestGhosted } from './interviews';

const NOW = new Date('2024-03-30T12:00:00.000Z');
const daysAgo = (days: number) => new Date(NOW.getTime() - days * 86_400_000);

beforeEach(() => jest.useFakeTimers({ now: NOW }));
afterEach(() => jest.useRealTimers());

describe('getDaysWithoutNews', () => {
  const waiting = { title: 'HR', status: 'waiting', scheduledAt: daysAgo(20) };
  const undated = { title: 'HR', status: 'scheduled', scheduledAt: null };
  const dated = { ...undated, scheduledAt: daysAgo(1) };

  it.each([
    ['nothing planned', 20, 'active', null, 20],
    ['nothing planned but recent news', 13, 'active', null, null],
    ['a step waiting for an answer', 20, 'active', waiting, 20],
    ['a step without a date', 20, 'active', undated, 20],
    ['a step with a date', 20, 'active', dated, null],
    ['a saved application', 20, 'saved', null, null],
    ['a closed status', 20, 'ghosted', null, null],
  ] as const)('with %s', (_case, days, status, nextStep, expected) => {
    const interview = {
      ...mapInterviewToDTO(buildInterviewRecord()),
      updatedAt: daysAgo(days),
      status,
      nextStep: nextStep as InterviewListItemDTO['nextStep'],
    };
    expect(getDaysWithoutNews(interview)).toBe(expected);
  });
});

describe('shouldSuggestGhosted', () => {
  it.each([
    [27, false, false],
    [28, false, true],
    [14, true, true],
  ])('%i days, follow-up %s: %s', (days, hasUnansweredFollowUp, expected) => {
    const { id, company, position, status } = buildInterviewRecord();
    expect(
      shouldSuggestGhosted({
        id,
        company,
        position,
        status,
        updatedAt: daysAgo(days),
        hasUnansweredFollowUp,
      }),
    ).toBe(expected);
  });
});
