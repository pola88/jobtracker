/** @jest-environment node */
import { prisma } from '@/lib/prisma';
import { mapInterviewStepToDTO } from '@/lib/validators/interview-step';
import {
  buildInterviewNoteRecord,
  buildInterviewStepRecord,
} from '@/test-utils/prisma-fixtures';

import {
  getInterviewNotes,
  getInterviewSteps,
  getInterviews,
} from './interviews';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    interview: { findMany: jest.fn() },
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
  it('breaks ties by id, so pages never skip or repeat rows', async () => {
    const findMany = jest.mocked(prisma.interview.findMany);
    findMany.mockResolvedValue([]);

    await getInterviews({
      userId: 'owner-id',
      pageSize: 10,
      sortBy: { status: 'asc' },
    });

    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: 'owner-id' },
        orderBy: [{ status: 'asc' }, { id: 'asc' }],
      }),
    );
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
