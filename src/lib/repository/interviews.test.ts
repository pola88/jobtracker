/** @jest-environment node */
import { prisma } from '@/lib/prisma';
import { mapInterviewToDTO } from '@/lib/validators/interview';
import { mapInterviewStepToDTO } from '@/lib/validators/interview-step';
import {
  buildInterviewNoteRecord,
  buildInterviewRecord,
  buildInterviewStepRecord,
} from '@/test-utils/prisma-fixtures';

import {
  getInterviewById,
  getInterviewNotes,
  getInterviewSteps,
  getInterviews,
} from './interviews';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    interview: {
      count: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
    },
    interviewNote: { findMany: jest.fn() },
    interviewStep: { findMany: jest.fn() },
  },
}));
// A cache hit returns the entry after a JSON round trip, like Next.js does.
jest.mock('next/cache', () => ({
  updateTag: jest.fn(),
  unstable_cache: (read: () => Promise<unknown>) => async () =>
    JSON.parse(JSON.stringify(await read())),
}));

describe('getInterviews', () => {
  const findMany = jest.mocked(prisma.interview.findMany);
  const count = jest.mocked(prisma.interview.count);
  const OWNER_QUERY = {
    userId: 'owner-id',
    pageSize: 10,
    staleAfterDays: 14,
  };

  beforeEach(() => {
    findMany.mockResolvedValue([]);
    count.mockResolvedValue(0);
  });

  it('breaks ties by id, so pages never skip or repeat rows', async () => {
    await getInterviews({ ...OWNER_QUERY, sortBy: { status: 'asc' } });

    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({ orderBy: [{ status: 'asc' }, { id: 'asc' }] }),
    );
  });

  const contains = { contains: 'acme', mode: 'insensitive' };
  const matchesText = { OR: [{ company: contains }, { position: contains }] };
  const isClosed = {
    status: { in: ['accepted', 'rejected', 'not_interested', 'ghosted'] },
  };

  it.each([
    ['nothing', {}, {}],
    ['a status group', { group: 'closed' }, isClosed],
    ['a text', { search: 'acme' }, matchesText],
    [
      'both',
      { group: 'closed', search: 'acme' },
      { ...isClosed, ...matchesText },
    ],
  ] as const)(
    'filters the rows and the total of the owner by %s',
    async (_case, filters, where) => {
      await getInterviews({ ...OWNER_QUERY, ...filters });

      const scopedWhere = { userId: 'owner-id', ...where };
      expect(findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: scopedWhere }),
      );
      expect(count).toHaveBeenCalledWith({ where: scopedWhere });
    },
  );

  it('returns the next step with Date values on a cache hit', async () => {
    const record = buildInterviewRecord();
    const { title, status, scheduledAt } = buildInterviewStepRecord();
    findMany.mockResolvedValue([
      { ...record, steps: [{ title, status, scheduledAt }] },
      { ...record, id: 'without-steps', steps: [] },
    ] as never);
    count.mockResolvedValue(2);

    await expect(getInterviews(OWNER_QUERY)).resolves.toEqual({
      interviews: [
        {
          ...mapInterviewToDTO(record),
          nextStep: { title, status, scheduledAt },
          daysWithoutNews: null,
        },
        {
          ...mapInterviewToDTO(record),
          id: 'without-steps',
          nextStep: null,
          daysWithoutNews: expect.any(Number),
        },
      ],
      nextCursor: undefined,
      total: 2,
    });
  });
});

describe('getInterviewById', () => {
  it('returns Date values on a cache hit, scoped to the owner', async () => {
    const record = buildInterviewRecord();
    jest.mocked(prisma.interview.findFirst).mockResolvedValue(record);

    await expect(
      getInterviewById({ id: record.id, userId: 'owner-id' }),
    ).resolves.toEqual(mapInterviewToDTO(record));
    expect(prisma.interview.findFirst).toHaveBeenCalledWith({
      where: { id: record.id, userId: 'owner-id' },
    });
  });

  it('returns null when it does not exist', async () => {
    jest.mocked(prisma.interview.findFirst).mockResolvedValue(null);

    await expect(
      getInterviewById({ id: 'missing', userId: 'owner-id' }),
    ).resolves.toBeNull();
  });
});

describe('getInterviewNotes', () => {
  const NOTE = buildInterviewNoteRecord();
  const findMany = jest.mocked(prisma.interviewNote.findMany);

  beforeEach(() => {
    findMany.mockResolvedValue([NOTE]);
  });

  it('returns notes with Date timestamps on a cache hit', async () => {
    await expect(
      getInterviewNotes({ interviewId: NOTE.interviewId, userId: 'owner-id' }),
    ).resolves.toEqual([NOTE]);
  });

  it('only reads notes of an interview owned by the user', async () => {
    await getInterviewNotes({
      interviewId: NOTE.interviewId,
      userId: 'owner-id',
    });

    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          interviewId: NOTE.interviewId,
          interview: { userId: 'owner-id' },
        },
      }),
    );
  });
});

describe('getInterviewSteps', () => {
  const STEP = buildInterviewStepRecord();
  const findMany = jest.mocked(prisma.interviewStep.findMany);

  it('returns steps with Date values on a cache hit, scoped to the owner', async () => {
    findMany.mockResolvedValue([STEP]);

    await expect(
      getInterviewSteps({ interviewId: STEP.interviewId, userId: 'owner-id' }),
    ).resolves.toEqual([mapInterviewStepToDTO(STEP)]);
    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          interviewId: STEP.interviewId,
          interview: { userId: 'owner-id' },
        },
      }),
    );
  });
});
