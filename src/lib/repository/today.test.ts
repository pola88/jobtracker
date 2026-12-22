/** @jest-environment node */
import { prisma } from '@/lib/prisma';
import {
  buildInterviewRecord,
  buildInterviewStepRecord,
} from '@/test-utils/prisma-fixtures';

import {
  findAgenda,
  findFunnelInterviews,
  findStalledInterviews,
} from './today';

jest.mock('@/lib/prisma', () => ({
  prisma: { interview: { findMany: jest.fn() } },
}));

const findMany = jest.mocked(prisma.interview.findMany);
const STALLED_QUERY = {
  userId: 'owner-id',
  staleAfterDays: 10,
  ghostedAfterDays: 20,
};
const mockRows = (rows: object[]) => findMany.mockResolvedValue(rows as never);

beforeEach(() => mockRows([]));

it.each([
  ['agenda', () => findAgenda('owner-id')],
  ['stalled', () => findStalledInterviews(STALLED_QUERY)],
  ['funnel', () => findFunnelInterviews({ userId: 'owner-id', days: 90 })],
])('scopes the %s to its owner', async (_name, find) => {
  await find();

  expect(findMany).toHaveBeenCalledWith(
    expect.objectContaining({
      where: expect.objectContaining({ userId: 'owner-id' }),
    }),
  );
});

describe('findAgenda', () => {
  it('lists the dated steps by date with their place in the process', async () => {
    const day = (date: string) => new Date(`2024-03-${date}T12:00:00.000Z`);
    const step = buildInterviewStepRecord;
    mockRows([
      {
        ...buildInterviewRecord({ company: 'Acme' }),
        steps: [
          step({ id: 'final', scheduledAt: day('20') }),
          step({ id: 'done', scheduledAt: day('01'), status: 'passed' }),
          step({ id: 'undated', scheduledAt: null }),
          step({ id: 'follow', scheduledAt: day('25'), type: 'follow_up' }),
        ],
      },
      {
        ...buildInterviewRecord({ company: 'Other' }),
        steps: [step({ id: 'other', scheduledAt: day('10') })],
      },
    ]);

    const agenda = await findAgenda('owner-id');

    expect(
      agenda.map(({ step, interview, position, totalSteps }) => [
        step.id,
        interview.company,
        position,
        totalSteps,
      ]),
    ).toEqual([
      ['other', 'Other', 1, 1],
      ['final', 'Acme', 2, 3],
      ['follow', 'Acme', null, 3],
    ]);
  });
});

describe('findStalledInterviews', () => {
  const NOW = new Date('2024-03-30T12:00:00.000Z');
  const daysAgo = (days: number) => new Date(NOW.getTime() - days * 86_400_000);

  beforeEach(() => jest.useFakeTimers({ now: NOW }));
  afterEach(() => jest.useRealTimers());

  it("uses the user's limit", async () => {
    await findStalledInterviews(STALLED_QUERY);

    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ updatedAt: { lte: daysAgo(10) } }),
      }),
    );
  });

  it.each([
    ['19 days', 19, [], false],
    ['20 days', 20, [], true],
    ['an unanswered follow-up', 10, [{ type: 'follow_up' }], true],
    ['news after the follow-up', 10, [{ type: 'interview' }], false],
  ])('after %s', async (_case, days, steps, suggestsGhosted) => {
    mockRows([{ id: 'one', updatedAt: daysAgo(days), steps }]);

    const [stalled] = await findStalledInterviews(STALLED_QUERY);
    expect(stalled.suggestsGhosted).toBe(suggestsGhosted);
  });
});
