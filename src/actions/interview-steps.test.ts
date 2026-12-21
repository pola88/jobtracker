/** @jest-environment node */
import { requireCurrentUser } from '@/lib/auth';
import {
  INTERVIEWS_TAG,
  interviewNotesTag,
  interviewStepsTag,
} from '@/lib/cache-tags';
import * as stepsRepository from '@/lib/repository/interview-steps';
import { findInterviewForUser } from '@/lib/repository/interviews';
import {
  type InterviewStepFormDTO,
  mapInterviewStepToDTO,
} from '@/lib/validators/interview-step';
import { getInvalidatedTags } from '@/test-utils/cache';
import { silenceConsoleError } from '@/test-utils/console';
import { expectModuleNotCalled } from '@/test-utils/mocks';
import {
  buildInterviewRecord,
  buildInterviewStepRecord,
  buildUserRecord,
} from '@/test-utils/prisma-fixtures';

import {
  addInterviewStepAction,
  deleteInterviewStepAction,
  updateInterviewStepAction,
} from './interview-steps';

jest.mock('next/cache', () => ({ updateTag: jest.fn() }));
jest.mock('@/lib/auth', () => ({ requireCurrentUser: jest.fn() }));
jest.mock('@/lib/repository/interviews', () => ({
  findInterviewForUser: jest.fn(),
}));
jest.mock('@/lib/repository/interview-steps', () => ({
  createInterviewStep: jest.fn(),
  deleteInterviewStep: jest.fn(),
  findInterviewStepForUser: jest.fn(),
  updateInterviewStep: jest.fn(),
}));

const repository = jest.mocked(stepsRepository);

const OWNER = buildUserRecord({ id: 'owner-id' });
const OTHER_USER = buildUserRecord({ id: 'other-user-id' });
const INTERVIEW = buildInterviewRecord({ userId: OWNER.id });
const STEP = buildInterviewStepRecord({ interviewId: INTERVIEW.id });
const MISSING_ID = 'clmissing0000000000000001';

const FORM: InterviewStepFormDTO = {
  title: 'Technical interview',
  type: 'interview' as const,
  status: 'scheduled',
  scheduledAt: new Date('2024-03-05T15:00:00.000Z'),
  notes: 'Bring laptop',
};
const UNTRUSTED_FORM = {
  ...FORM,
  notes: '  Bring laptop  ',
  interviewId: 'forged-interview-id',
  userId: OTHER_USER.id,
};
const INVALID_FORM = { ...FORM, title: 'A' };

const signInAs = (user: typeof OWNER) =>
  jest.mocked(requireCurrentUser).mockResolvedValue(user);

const signOut = () =>
  jest
    .mocked(requireCurrentUser)
    .mockRejectedValue(new Error('Not authenticated'));

const expectRepositoryNotCalled = () => {
  expect(findInterviewForUser).not.toHaveBeenCalled();
  expectModuleNotCalled(repository);
};

beforeEach(() => {
  jest.resetAllMocks();
  signInAs(OWNER);
  jest
    .mocked(findInterviewForUser)
    .mockImplementation(async ({ id, userId }) =>
      id === INTERVIEW.id && userId === OWNER.id ? INTERVIEW : null,
    );
  repository.findInterviewStepForUser.mockImplementation(
    async ({ stepId, interviewId, userId }) =>
      stepId === STEP.id && interviewId === INTERVIEW.id && userId === OWNER.id
        ? { id: STEP.id, interviewId: STEP.interviewId }
        : null,
  );
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('addInterviewStepAction', () => {
  it('creates the step on the owned interview with only the parsed fields', async () => {
    await addInterviewStepAction(INTERVIEW.id, UNTRUSTED_FORM);

    expect(repository.createInterviewStep).toHaveBeenCalledTimes(1);
    expect(repository.createInterviewStep).toHaveBeenCalledWith({
      interviewId: INTERVIEW.id,
      data: FORM,
    });
  });

  it('returns the created step', async () => {
    const step = mapInterviewStepToDTO(buildInterviewStepRecord());
    repository.createInterviewStep.mockResolvedValue(step);

    await expect(addInterviewStepAction(INTERVIEW.id, FORM)).resolves.toEqual({
      success: true,
      step,
    });
  });

  it('invalidates the interviews list and the interview steps', async () => {
    await addInterviewStepAction(INTERVIEW.id, FORM);

    expect(getInvalidatedTags()).toEqual(
      [INTERVIEWS_TAG, interviewStepsTag(INTERVIEW.id)].sort(),
    );
  });

  it('rejects invalid data without touching the repository', async () => {
    await expect(
      addInterviewStepAction(INTERVIEW.id, INVALID_FORM),
    ).resolves.toEqual({
      success: false,
      message: 'action_errors.step_invalid',
    });
    expectRepositoryNotCalled();
  });

  it.each([
    ['does not exist', MISSING_ID, OWNER],
    ['belongs to another user', INTERVIEW.id, OTHER_USER],
  ])('creates nothing when the interview %s', async (_label, id, user) => {
    signInAs(user);

    await expect(addInterviewStepAction(id, FORM)).resolves.toEqual({
      success: false,
      message: 'action_errors.interview_not_found',
    });
    expect(repository.createInterviewStep).not.toHaveBeenCalled();
    expect(getInvalidatedTags()).toEqual([]);
  });

  it('fails without touching the repository when not authenticated', async () => {
    silenceConsoleError();
    signOut();

    await expect(addInterviewStepAction(INTERVIEW.id, FORM)).resolves.toEqual({
      success: false,
      message: 'action_errors.step_save_failed',
    });
    expectRepositoryNotCalled();
  });

  it('returns a generic failure and keeps the cache when the repository throws', async () => {
    silenceConsoleError();
    repository.createInterviewStep.mockRejectedValue(new Error('db down'));

    await expect(addInterviewStepAction(INTERVIEW.id, FORM)).resolves.toEqual({
      success: false,
      message: 'action_errors.step_save_failed',
    });
    expect(getInvalidatedTags()).toEqual([]);
  });
});

describe('updateInterviewStepAction', () => {
  it('updates the step scoped to the signed-in user with only the parsed fields', async () => {
    await updateInterviewStepAction(INTERVIEW.id, STEP.id, UNTRUSTED_FORM);

    expect(repository.updateInterviewStep).toHaveBeenCalledTimes(1);
    expect(repository.updateInterviewStep).toHaveBeenCalledWith({
      stepId: STEP.id,
      interviewId: INTERVIEW.id,
      userId: OWNER.id,
      data: FORM,
    });
  });

  it('returns the saved step', async () => {
    const step = mapInterviewStepToDTO(buildInterviewStepRecord());
    repository.updateInterviewStep.mockResolvedValue(step);

    await expect(
      updateInterviewStepAction(INTERVIEW.id, STEP.id, FORM),
    ).resolves.toEqual({ success: true, step });
  });

  it('keeps a missing date as null', async () => {
    await updateInterviewStepAction(INTERVIEW.id, STEP.id, {
      ...FORM,
      scheduledAt: null,
    });

    expect(repository.updateInterviewStep).toHaveBeenCalledWith(
      expect.objectContaining({ data: { ...FORM, scheduledAt: null } }),
    );
  });

  it('invalidates the interviews list and the interview steps', async () => {
    await updateInterviewStepAction(INTERVIEW.id, STEP.id, FORM);

    expect(getInvalidatedTags()).toEqual(
      [INTERVIEWS_TAG, interviewStepsTag(INTERVIEW.id)].sort(),
    );
  });

  it('rejects invalid data without touching the repository', async () => {
    await expect(
      updateInterviewStepAction(INTERVIEW.id, STEP.id, INVALID_FORM),
    ).resolves.toEqual({
      success: false,
      message: 'action_errors.step_invalid',
    });
    expectRepositoryNotCalled();
  });

  it.each([
    ['does not exist', INTERVIEW.id, MISSING_ID, OWNER],
    ['is on another interview', MISSING_ID, STEP.id, OWNER],
    ['belongs to another user', INTERVIEW.id, STEP.id, OTHER_USER],
  ])(
    'updates nothing when the step %s',
    async (_label, interviewId, stepId, user) => {
      signInAs(user);

      await expect(
        updateInterviewStepAction(interviewId, stepId, FORM),
      ).resolves.toEqual({
        success: false,
        message: 'action_errors.step_not_found',
      });
      expect(repository.updateInterviewStep).not.toHaveBeenCalled();
      expect(getInvalidatedTags()).toEqual([]);
    },
  );

  it('fails without touching the repository when not authenticated', async () => {
    silenceConsoleError();
    signOut();

    await expect(
      updateInterviewStepAction(INTERVIEW.id, STEP.id, FORM),
    ).resolves.toEqual({
      success: false,
      message: 'action_errors.step_update_failed',
    });
    expectRepositoryNotCalled();
  });

  it('returns a generic failure and keeps the cache when the repository throws', async () => {
    silenceConsoleError();
    repository.updateInterviewStep.mockRejectedValue(new Error('db down'));

    await expect(
      updateInterviewStepAction(INTERVIEW.id, STEP.id, FORM),
    ).resolves.toEqual({
      success: false,
      message: 'action_errors.step_update_failed',
    });
    expect(getInvalidatedTags()).toEqual([]);
  });
});

describe('deleteInterviewStepAction', () => {
  const REF = { stepId: STEP.id, interviewId: INTERVIEW.id };

  it('deletes the step scoped to the signed-in user', async () => {
    await expect(deleteInterviewStepAction(REF)).resolves.toEqual({
      success: true,
    });

    expect(repository.deleteInterviewStep).toHaveBeenCalledTimes(1);
    expect(repository.deleteInterviewStep).toHaveBeenCalledWith({
      ...REF,
      userId: OWNER.id,
    });
  });

  it('ignores a userId sent by the client', async () => {
    signInAs(OTHER_USER);
    const forgedRef = { ...REF, userId: OWNER.id };

    await deleteInterviewStepAction(forgedRef);

    expect(repository.deleteInterviewStep).not.toHaveBeenCalled();
  });

  it('invalidates the interviews list and the interview steps', async () => {
    await deleteInterviewStepAction(REF);

    expect(getInvalidatedTags()).toEqual(
      [
        INTERVIEWS_TAG,
        interviewNotesTag(INTERVIEW.id),
        interviewStepsTag(INTERVIEW.id),
      ].sort(),
    );
  });

  it.each([
    ['does not exist', { ...REF, stepId: MISSING_ID }, OWNER],
    ['is on another interview', { ...REF, interviewId: MISSING_ID }, OWNER],
    ['belongs to another user', REF, OTHER_USER],
  ])('fails without deleting when the step %s', async (_label, ref, user) => {
    signInAs(user);

    await expect(deleteInterviewStepAction(ref)).resolves.toEqual({
      success: false,
      message: 'action_errors.step_not_found',
    });
    expect(repository.deleteInterviewStep).not.toHaveBeenCalled();
    expect(getInvalidatedTags()).toEqual([]);
  });

  it('fails without touching the repository when not authenticated', async () => {
    silenceConsoleError();
    signOut();

    await expect(deleteInterviewStepAction(REF)).resolves.toEqual({
      success: false,
      message: 'action_errors.step_delete_failed',
    });
    expectRepositoryNotCalled();
  });

  it('returns a generic failure and keeps the cache when the repository throws', async () => {
    silenceConsoleError();
    repository.deleteInterviewStep.mockRejectedValue(new Error('db down'));

    await expect(deleteInterviewStepAction(REF)).resolves.toEqual({
      success: false,
      message: 'action_errors.step_delete_failed',
    });
    expect(getInvalidatedTags()).toEqual([]);
  });
});
