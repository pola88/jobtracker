/** @jest-environment node */
import { requireCurrentUser } from '@/lib/auth';
import { INTERVIEWS_TAG, interviewNotesTag } from '@/lib/cache-tags';
import * as notesRepository from '@/lib/repository/interview-notes';
import { findInterviewStepForUser } from '@/lib/repository/interview-steps';
import { findInterviewForUser } from '@/lib/repository/interviews';
import { getInvalidatedTags } from '@/test-utils/cache';
import { silenceConsoleError } from '@/test-utils/console';
import { expectModuleNotCalled } from '@/test-utils/mocks';
import {
  buildInterviewNoteRecord,
  buildInterviewRecord,
  buildUserRecord,
} from '@/test-utils/prisma-fixtures';

import {
  addInterviewNoteAction,
  deleteInterviewNoteAction,
  updateInterviewNoteAction,
} from './interview-notes';

jest.mock('next/cache', () => ({ updateTag: jest.fn() }));
jest.mock('@/lib/auth', () => ({ requireCurrentUser: jest.fn() }));
jest.mock('@/lib/repository/interviews', () => ({
  findInterviewForUser: jest.fn(),
}));
jest.mock('@/lib/repository/interview-steps', () => ({
  findInterviewStepForUser: jest.fn(),
}));
jest.mock('@/lib/repository/interview-notes', () => ({
  createInterviewNote: jest.fn(),
  deleteInterviewNote: jest.fn(),
  findInterviewNoteForUser: jest.fn(),
  updateInterviewNote: jest.fn(),
}));

const repository = jest.mocked(notesRepository);

const OWNER = buildUserRecord({ id: 'owner-id' });
const OTHER_USER = buildUserRecord({ id: 'other-user-id' });
const INTERVIEW = buildInterviewRecord({ userId: OWNER.id });
const NOTE = buildInterviewNoteRecord({ interviewId: INTERVIEW.id });
const MISSING_ID = 'clmissing0000000000000001';

const FORM = { content: 'Great call' };
const UNTRUSTED_FORM = {
  ...FORM,
  interviewId: 'forged-interview-id',
  userId: OTHER_USER.id,
};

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
  repository.findInterviewNoteForUser.mockImplementation(
    async ({ noteId, interviewId, userId }) =>
      noteId === NOTE.id && interviewId === INTERVIEW.id && userId === OWNER.id
        ? NOTE
        : null,
  );
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('addInterviewNoteAction', () => {
  beforeEach(() => {
    repository.createInterviewNote.mockResolvedValue(NOTE);
  });

  it('creates the note on the owned interview with only the parsed fields', async () => {
    await addInterviewNoteAction(INTERVIEW.id, UNTRUSTED_FORM);

    expect(repository.createInterviewNote).toHaveBeenCalledTimes(1);
    expect(repository.createInterviewNote).toHaveBeenCalledWith({
      interviewId: INTERVIEW.id,
      data: FORM,
    });
  });

  it('links the note to a step of the same owned interview', async () => {
    const stepId = 'clstep0000000000000000001';
    const step = { id: stepId, interviewId: INTERVIEW.id };
    jest.mocked(findInterviewStepForUser).mockResolvedValue(step);

    await addInterviewNoteAction(INTERVIEW.id, { ...FORM, stepId });

    expect(findInterviewStepForUser).toHaveBeenCalledWith({
      stepId,
      interviewId: INTERVIEW.id,
      userId: OWNER.id,
    });
    expect(repository.createInterviewNote).toHaveBeenCalledWith({
      interviewId: INTERVIEW.id,
      data: { ...FORM, stepId },
    });
  });

  it('rejects a step that is missing or belongs to someone else', async () => {
    jest.mocked(findInterviewStepForUser).mockResolvedValue(null);

    await expect(
      addInterviewNoteAction(INTERVIEW.id, { ...FORM, stepId: MISSING_ID }),
    ).resolves.toEqual({
      success: false,
      message: 'action_errors.step_not_found',
    });
    expect(repository.createInterviewNote).not.toHaveBeenCalled();
  });

  it('returns the created note', async () => {
    await expect(addInterviewNoteAction(INTERVIEW.id, FORM)).resolves.toEqual({
      success: true,
      note: NOTE,
    });
  });

  it('invalidates the interviews list and the interview notes', async () => {
    await addInterviewNoteAction(INTERVIEW.id, FORM);

    expect(getInvalidatedTags()).toEqual(
      [INTERVIEWS_TAG, interviewNotesTag(INTERVIEW.id)].sort(),
    );
  });

  it('rejects invalid content without touching the repository', async () => {
    await expect(
      addInterviewNoteAction(INTERVIEW.id, { content: 'ab' }),
    ).resolves.toEqual({
      success: false,
      message: 'action_errors.note_invalid',
    });
    expectRepositoryNotCalled();
  });

  it.each([
    ['does not exist', MISSING_ID, OWNER],
    ['belongs to another user', INTERVIEW.id, OTHER_USER],
  ])('creates nothing when the interview %s', async (_label, id, user) => {
    signInAs(user);

    await expect(addInterviewNoteAction(id, FORM)).resolves.toEqual({
      success: false,
      message: 'action_errors.interview_not_found',
    });
    expect(repository.createInterviewNote).not.toHaveBeenCalled();
    expect(getInvalidatedTags()).toEqual([]);
  });

  it('fails without touching the repository when not authenticated', async () => {
    silenceConsoleError();
    signOut();

    await expect(addInterviewNoteAction(INTERVIEW.id, FORM)).resolves.toEqual({
      success: false,
      message: 'action_errors.note_save_failed',
    });
    expectRepositoryNotCalled();
  });

  it('returns a generic failure and keeps the cache when the repository throws', async () => {
    silenceConsoleError();
    repository.createInterviewNote.mockRejectedValue(new Error('db down'));

    await expect(addInterviewNoteAction(INTERVIEW.id, FORM)).resolves.toEqual({
      success: false,
      message: 'action_errors.note_save_failed',
    });
    expect(getInvalidatedTags()).toEqual([]);
  });
});

describe('updateInterviewNoteAction', () => {
  const UPDATED_NOTE = { ...NOTE, content: 'Even better call' };
  const UPDATE_FORM = { content: UPDATED_NOTE.content };

  beforeEach(() => {
    repository.updateInterviewNote.mockResolvedValue(UPDATED_NOTE);
  });

  it('updates the note scoped to the signed-in user with only the parsed fields', async () => {
    await updateInterviewNoteAction(INTERVIEW.id, NOTE.id, {
      ...UNTRUSTED_FORM,
      ...UPDATE_FORM,
    });

    expect(repository.updateInterviewNote).toHaveBeenCalledTimes(1);
    expect(repository.updateInterviewNote).toHaveBeenCalledWith({
      noteId: NOTE.id,
      interviewId: INTERVIEW.id,
      userId: OWNER.id,
      data: UPDATE_FORM,
    });
  });

  it('reports success', async () => {
    await expect(
      updateInterviewNoteAction(INTERVIEW.id, NOTE.id, UPDATE_FORM),
    ).resolves.toMatchObject({ success: true });
  });

  it('returns the updated note', async () => {
    const response = await updateInterviewNoteAction(
      INTERVIEW.id,
      NOTE.id,
      UPDATE_FORM,
    );

    expect(response.note).toEqual(UPDATED_NOTE);
  });

  it('invalidates the interview notes', async () => {
    await updateInterviewNoteAction(INTERVIEW.id, NOTE.id, UPDATE_FORM);

    expect(getInvalidatedTags()).toEqual([interviewNotesTag(INTERVIEW.id)]);
  });

  it('rejects invalid content without touching the repository', async () => {
    await expect(
      updateInterviewNoteAction(INTERVIEW.id, NOTE.id, { content: 'ab' }),
    ).resolves.toEqual({
      success: false,
      message: 'action_errors.note_invalid',
    });
    expectRepositoryNotCalled();
  });

  it.each([
    ['does not exist', MISSING_ID, OWNER],
    ['belongs to another user', INTERVIEW.id, OTHER_USER],
  ])('updates nothing when the interview %s', async (_label, id, user) => {
    signInAs(user);

    await expect(
      updateInterviewNoteAction(id, NOTE.id, UPDATE_FORM),
    ).resolves.toEqual({
      success: false,
      message: 'action_errors.note_invalid',
    });
    expect(repository.updateInterviewNote).not.toHaveBeenCalled();
    expect(getInvalidatedTags()).toEqual([]);
  });

  it('fails without touching the repository when not authenticated', async () => {
    silenceConsoleError();
    signOut();

    await expect(
      updateInterviewNoteAction(INTERVIEW.id, NOTE.id, UPDATE_FORM),
    ).resolves.toEqual({
      success: false,
      message: 'action_errors.note_invalid',
    });
    expectRepositoryNotCalled();
  });

  it('returns a generic failure and keeps the cache when the repository throws', async () => {
    silenceConsoleError();
    repository.updateInterviewNote.mockRejectedValue(
      new Error('Record to update not found'),
    );

    await expect(
      updateInterviewNoteAction(INTERVIEW.id, MISSING_ID, UPDATE_FORM),
    ).resolves.toEqual({
      success: false,
      message: 'action_errors.note_invalid',
    });
    expect(getInvalidatedTags()).toEqual([]);
  });
});

describe('deleteInterviewNoteAction', () => {
  const REF = { noteId: NOTE.id, interviewId: INTERVIEW.id };

  it('deletes the note scoped to the signed-in user', async () => {
    await expect(deleteInterviewNoteAction(REF)).resolves.toEqual({
      success: true,
    });

    expect(repository.deleteInterviewNote).toHaveBeenCalledTimes(1);
    expect(repository.deleteInterviewNote).toHaveBeenCalledWith({
      ...REF,
      userId: OWNER.id,
    });
  });

  it('ignores a userId sent by the client', async () => {
    signInAs(OTHER_USER);
    const forgedRef = { ...REF, userId: OWNER.id };

    await deleteInterviewNoteAction(forgedRef);

    expect(repository.deleteInterviewNote).not.toHaveBeenCalled();
  });

  it('invalidates the interviews list and the interview notes', async () => {
    await deleteInterviewNoteAction(REF);

    expect(getInvalidatedTags()).toEqual(
      [INTERVIEWS_TAG, interviewNotesTag(INTERVIEW.id)].sort(),
    );
  });

  it.each([
    ['does not exist', { ...REF, noteId: MISSING_ID }, OWNER],
    ['is on another interview', { ...REF, interviewId: MISSING_ID }, OWNER],
    ['belongs to another user', REF, OTHER_USER],
  ])('fails without deleting when the note %s', async (_label, ref, user) => {
    signInAs(user);

    await expect(deleteInterviewNoteAction(ref)).resolves.toEqual({
      success: false,
      message: 'action_errors.note_not_found',
    });
    expect(repository.deleteInterviewNote).not.toHaveBeenCalled();
    expect(getInvalidatedTags()).toEqual([]);
  });

  it('fails without touching the repository when not authenticated', async () => {
    silenceConsoleError();
    signOut();

    await expect(deleteInterviewNoteAction(REF)).resolves.toEqual({
      success: false,
      message: 'action_errors.note_delete_failed',
    });
    expectRepositoryNotCalled();
  });

  it('returns a generic failure and keeps the cache when the repository throws', async () => {
    silenceConsoleError();
    repository.deleteInterviewNote.mockRejectedValue(new Error('db down'));

    await expect(deleteInterviewNoteAction(REF)).resolves.toEqual({
      success: false,
      message: 'action_errors.note_delete_failed',
    });
    expect(getInvalidatedTags()).toEqual([]);
  });
});
