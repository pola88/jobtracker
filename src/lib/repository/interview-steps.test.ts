/** @jest-environment node */
import { prisma } from '@/lib/prisma';
import { mapInterviewStepToDTO } from '@/lib/validators/interview-step';
import { buildInterviewStepRecord } from '@/test-utils/prisma-fixtures';

import { updateInterviewStep } from './interview-steps';

jest.mock('next/cache', () => ({}));
jest.mock('@/lib/prisma', () => {
  const client = {
    interview: { update: jest.fn() },
    interviewStep: { update: jest.fn() },
    $transaction: (run: (tx: unknown) => unknown) => run(client),
  };
  return { prisma: client };
});

const STEP = buildInterviewStepRecord();

describe('updateInterviewStep', () => {
  const update = () =>
    updateInterviewStep({
      stepId: STEP.id,
      interviewId: STEP.interviewId,
      userId: 'owner-id',
      data: {
        type: STEP.type,
        title: STEP.title,
        status: STEP.status,
        scheduledAt: null,
        notes: undefined,
      },
    });

  beforeEach(() => {
    jest.mocked(prisma.interviewStep.update).mockResolvedValue(STEP);
  });

  it('returns the saved step as a DTO', async () => {
    await expect(update()).resolves.toEqual(mapInterviewStepToDTO(STEP));
  });

  it('clears empty notes, scoped to the owner', async () => {
    await update();

    expect(prisma.interviewStep.update).toHaveBeenCalledWith({
      where: {
        id: STEP.id,
        interview: { id: STEP.interviewId, userId: 'owner-id' },
      },
      data: expect.objectContaining({ notes: null, scheduledAt: null }),
    });
  });

  it('marks the interview as updated', async () => {
    await update();

    expect(prisma.interview.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: STEP.interviewId } }),
    );
  });
});
