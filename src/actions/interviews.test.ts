/** @jest-environment node */
import { InterviewStatus } from '@prisma/client';

import { requireCurrentUser } from '@/lib/auth';
import { INTERVIEWS_TAG, interviewTag } from '@/lib/cache-tags';
import * as interviewsRepository from '@/lib/repository/interviews';
import {
  type InterviewFormDTO,
  type InterviewListQueryInput,
  mapInterviewToDTO,
} from '@/lib/validators/interview';
import { getInvalidatedTags } from '@/test-utils/cache';
import { silenceConsoleError } from '@/test-utils/console';
import { expectModuleNotCalled } from '@/test-utils/mocks';
import {
  buildInterviewNoteRecord,
  buildInterviewRecord,
  buildInterviewStepRecord,
  buildUserRecord,
} from '@/test-utils/prisma-fixtures';

import {
  createInterviewAction,
  deleteInterviewAction,
  getInterviewByIdAction,
  getInterviewNotesAction,
  getInterviewStepsAction,
  getInterviewsAction,
  getMetricAction,
  updateInterviewAction,
  updateInterviewStatusAction,
} from './interviews';

jest.mock('next/cache', () => ({ updateTag: jest.fn() }));
jest.mock('@/lib/auth', () => ({ requireCurrentUser: jest.fn() }));
jest.mock('@/lib/repository/interviews', () => ({
  createInterview: jest.fn(),
  deleteInterview: jest.fn(),
  findInterviewForUser: jest.fn(),
  getInterviewById: jest.fn(),
  getInterviewNotes: jest.fn(),
  getInterviewSteps: jest.fn(),
  getInterviews: jest.fn(),
  getMetric: jest.fn(),
  updateInterview: jest.fn(),
  updateInterviewStatus: jest.fn(),
}));

const repository = jest.mocked(interviewsRepository);

const OWNER = buildUserRecord({ id: 'owner-id' });
const OTHER_USER = buildUserRecord({ id: 'other-user-id' });
const INTERVIEW = buildInterviewRecord({ userId: OWNER.id });
const MISSING_ID = 'clmissing0000000000000001';

const buildForm = (
  overrides: Partial<InterviewFormDTO> = {},
): InterviewFormDTO => ({
  company: 'Acme',
  position: 'Engineer',
  recruiter: 'Jane',
  recruiterRole: null,
  source: null,
  date: new Date('2024-03-01T15:00:00.000Z'),
  compensationType: 'fixed',
  compensationLower: 50000,
  compensationUpper: 70000,
  currency: 'USD',
  status: 'active',
  link: 'https://acme.example.com/jobs/1',
  ...overrides,
});

const signInAs = (user: typeof OWNER) =>
  jest.mocked(requireCurrentUser).mockResolvedValue(user);

const signOut = () =>
  jest
    .mocked(requireCurrentUser)
    .mockRejectedValue(new Error('Not authenticated'));

const expectRepositoryNotCalled = () => expectModuleNotCalled(repository);

beforeEach(() => {
  jest.resetAllMocks();
  signInAs(OWNER);
  repository.findInterviewForUser.mockImplementation(async ({ id, userId }) =>
    id === INTERVIEW.id && userId === INTERVIEW.userId ? INTERVIEW : null,
  );
});

afterEach(() => {
  jest.restoreAllMocks();
});

// What the form can send on top of the declared type, and what must come out.
const UNTRUSTED_FORM = {
  ...buildForm({ recruiter: '  Jane  ', link: '', compensationLower: 0 }),
  id: 'forged-id',
  userId: OTHER_USER.id,
};
const PARSED_FORM = buildForm({
  recruiter: 'Jane',
  link: null,
  compensationLower: undefined,
});

describe('createInterviewAction', () => {
  beforeEach(() => {
    repository.createInterview.mockResolvedValue(INTERVIEW);
  });

  it('creates the interview for the signed-in user with only the parsed fields', async () => {
    await createInterviewAction(UNTRUSTED_FORM);

    expect(repository.createInterview).toHaveBeenCalledTimes(1);
    expect(repository.createInterview).toHaveBeenCalledWith({
      userId: OWNER.id,
      data: PARSED_FORM,
    });
  });

  it('returns the new interview id', async () => {
    await expect(createInterviewAction(buildForm())).resolves.toEqual({
      success: true,
      interviewId: INTERVIEW.id,
    });
  });

  it('invalidates the interviews list', async () => {
    await createInterviewAction(buildForm());

    expect(getInvalidatedTags()).toEqual([INTERVIEWS_TAG]);
  });

  it.each([
    ['a too short company', { company: 'A' }],
    ['a non-http link', { link: 'javascript:alert(1)' }],
  ])('rejects %s without touching the repository', async (_label, invalid) => {
    await expect(createInterviewAction(buildForm(invalid))).resolves.toEqual({
      success: false,
      message: 'generic_errors.invalid_data',
    });
    expectRepositoryNotCalled();
    expect(getInvalidatedTags()).toEqual([]);
  });

  it('fails without touching the repository when not authenticated', async () => {
    silenceConsoleError();
    signOut();

    await expect(createInterviewAction(buildForm())).resolves.toEqual({
      success: false,
      message: 'action_errors.interview_create_failed',
    });
    expectRepositoryNotCalled();
  });

  it('returns a generic failure and keeps the cache when the repository throws', async () => {
    silenceConsoleError();
    repository.createInterview.mockRejectedValue(new Error('db down'));

    await expect(createInterviewAction(buildForm())).resolves.toEqual({
      success: false,
      message: 'action_errors.interview_create_failed',
    });
    expect(getInvalidatedTags()).toEqual([]);
  });
});

const { status: _status, ...PARSED_UPDATE } = PARSED_FORM;

describe('updateInterviewAction', () => {
  it('updates the interview scoped to the signed-in user with only the parsed fields', async () => {
    await updateInterviewAction(INTERVIEW.id, UNTRUSTED_FORM);

    expect(repository.updateInterview).toHaveBeenCalledTimes(1);
    expect(repository.updateInterview).toHaveBeenCalledWith({
      id: INTERVIEW.id,
      userId: OWNER.id,
      data: PARSED_UPDATE,
    });
  });

  it('returns the updated interview id', async () => {
    await expect(
      updateInterviewAction(INTERVIEW.id, buildForm()),
    ).resolves.toEqual({
      success: true,
      interviewId: INTERVIEW.id,
    });
  });

  it('invalidates the interviews list and the interview detail', async () => {
    await updateInterviewAction(INTERVIEW.id, buildForm());

    expect(getInvalidatedTags()).toEqual(
      [INTERVIEWS_TAG, interviewTag(INTERVIEW.id)].sort(),
    );
  });

  it('rejects invalid data without touching the repository', async () => {
    await expect(
      updateInterviewAction(INTERVIEW.id, buildForm({ company: '' })),
    ).resolves.toEqual({
      success: false,
      message: 'generic_errors.invalid_data',
    });
    expectRepositoryNotCalled();
  });

  it.each([
    ['does not exist', MISSING_ID, OWNER],
    ['belongs to another user', INTERVIEW.id, OTHER_USER],
  ])('updates nothing when the interview %s', async (_label, id, user) => {
    signInAs(user);

    await expect(updateInterviewAction(id, buildForm())).resolves.toEqual({
      success: false,
      message: 'action_errors.interview_not_found',
    });
    expect(repository.updateInterview).not.toHaveBeenCalled();
    expect(getInvalidatedTags()).toEqual([]);
  });

  it('fails without touching the repository when not authenticated', async () => {
    silenceConsoleError();
    signOut();

    await expect(
      updateInterviewAction(INTERVIEW.id, buildForm()),
    ).resolves.toEqual({
      success: false,
      message: 'action_errors.interview_update_failed',
    });
    expectRepositoryNotCalled();
  });

  it('returns a generic failure and keeps the cache when the repository throws', async () => {
    silenceConsoleError();
    repository.updateInterview.mockRejectedValue(new Error('db down'));

    await expect(
      updateInterviewAction(INTERVIEW.id, buildForm()),
    ).resolves.toEqual({
      success: false,
      message: 'action_errors.interview_update_failed',
    });
    expect(getInvalidatedTags()).toEqual([]);
  });
});

describe('deleteInterviewAction', () => {
  it('deletes the interview scoped to the signed-in user', async () => {
    await expect(deleteInterviewAction(INTERVIEW.id)).resolves.toEqual({
      success: true,
    });

    expect(repository.deleteInterview).toHaveBeenCalledTimes(1);
    expect(repository.deleteInterview).toHaveBeenCalledWith({
      id: INTERVIEW.id,
      userId: OWNER.id,
    });
  });

  it('invalidates the interviews list', async () => {
    await deleteInterviewAction(INTERVIEW.id);

    expect(getInvalidatedTags()).toEqual(
      expect.arrayContaining([INTERVIEWS_TAG]),
    );
  });

  it('invalidates the detail of the deleted interview', async () => {
    await deleteInterviewAction(INTERVIEW.id);

    expect(getInvalidatedTags()).toContain(interviewTag(INTERVIEW.id));
  });

  it.each([
    ['empty', ''],
    ['an operator object', { not: '' } as unknown as string],
  ])(
    'rejects an id that is %s without touching the repository',
    async (_label, id) => {
      await expect(deleteInterviewAction(id)).resolves.toEqual({
        success: false,
        message: 'generic_errors.invalid_data',
      });
      expectRepositoryNotCalled();
    },
  );

  it.each([
    ['does not exist', MISSING_ID, OWNER],
    ['belongs to another user', INTERVIEW.id, OTHER_USER],
  ])(
    'fails without deleting when the interview %s',
    async (_label, id, user) => {
      signInAs(user);

      await expect(deleteInterviewAction(id)).resolves.toEqual({
        success: false,
        message: 'action_errors.interview_not_found',
      });
      expect(repository.deleteInterview).not.toHaveBeenCalled();
      expect(getInvalidatedTags()).toEqual([]);
    },
  );

  it('fails without touching the repository when not authenticated', async () => {
    silenceConsoleError();
    signOut();

    await expect(deleteInterviewAction(INTERVIEW.id)).resolves.toEqual({
      success: false,
      message: 'action_errors.interview_delete_failed',
    });
    expectRepositoryNotCalled();
  });

  it('returns a generic failure and keeps the cache when the repository throws', async () => {
    silenceConsoleError();
    repository.deleteInterview.mockRejectedValue(new Error('db down'));

    await expect(deleteInterviewAction(INTERVIEW.id)).resolves.toEqual({
      success: false,
      message: 'action_errors.interview_delete_failed',
    });
    expect(getInvalidatedTags()).toEqual([]);
  });
});

describe('updateInterviewStatusAction', () => {
  it('updates the status scoped to the signed-in user', async () => {
    await expect(
      updateInterviewStatusAction(INTERVIEW.id, InterviewStatus.rejected),
    ).resolves.toEqual({ success: true });

    expect(repository.updateInterviewStatus).toHaveBeenCalledTimes(1);
    expect(repository.updateInterviewStatus).toHaveBeenCalledWith({
      id: INTERVIEW.id,
      userId: OWNER.id,
      status: InterviewStatus.rejected,
    });
  });

  it('invalidates the interviews list and the interview detail', async () => {
    await updateInterviewStatusAction(INTERVIEW.id, InterviewStatus.rejected);

    expect(getInvalidatedTags()).toEqual(
      [INTERVIEWS_TAG, interviewTag(INTERVIEW.id)].sort(),
    );
  });

  it.each([
    ['empty', ''],
    ['an operator object', { not: '' } as unknown as string],
  ])(
    'rejects an id that is %s without touching the repository',
    async (_label, id) => {
      await expect(
        updateInterviewStatusAction(id, InterviewStatus.rejected),
      ).resolves.toEqual({
        success: false,
        message: 'generic_errors.invalid_data',
      });
      expectRepositoryNotCalled();
    },
  );

  it.each([
    ['saved', 'applied', expect.any(Date)],
    ['saved', 'saved', undefined],
    ['applied', 'active', undefined],
  ] as const)(
    'from %s to %s sets the application date to %s',
    async (from, to, date) => {
      repository.findInterviewForUser.mockResolvedValue({
        ...INTERVIEW,
        status: from,
      });

      await updateInterviewStatusAction(INTERVIEW.id, to);

      expect(repository.updateInterviewStatus).toHaveBeenCalledWith({
        id: INTERVIEW.id,
        userId: OWNER.id,
        status: to,
        date,
      });
    },
  );

  it('rejects an unknown status without touching the repository', async () => {
    await expect(
      updateInterviewStatusAction(
        INTERVIEW.id,
        'not-a-status' as InterviewStatus,
      ),
    ).resolves.toEqual({
      success: false,
      message: 'generic_errors.invalid_data',
    });
    expectRepositoryNotCalled();
  });

  it.each([
    ['does not exist', MISSING_ID, OWNER],
    ['belongs to another user', INTERVIEW.id, OTHER_USER],
  ])(
    'fails without updating when the interview %s',
    async (_label, id, user) => {
      signInAs(user);

      await expect(
        updateInterviewStatusAction(id, InterviewStatus.rejected),
      ).resolves.toEqual({
        success: false,
        message: 'action_errors.interview_not_found',
      });
      expect(repository.updateInterviewStatus).not.toHaveBeenCalled();
      expect(getInvalidatedTags()).toEqual([]);
    },
  );

  it('fails without touching the repository when not authenticated', async () => {
    silenceConsoleError();
    signOut();

    await expect(
      updateInterviewStatusAction(INTERVIEW.id, InterviewStatus.rejected),
    ).resolves.toEqual({
      success: false,
      message: 'action_errors.interview_status_failed',
    });
    expectRepositoryNotCalled();
  });

  it('returns a generic failure and keeps the cache when the repository throws', async () => {
    silenceConsoleError();
    repository.updateInterviewStatus.mockRejectedValue(new Error('db down'));

    await expect(
      updateInterviewStatusAction(INTERVIEW.id, InterviewStatus.rejected),
    ).resolves.toEqual({
      success: false,
      message: 'action_errors.interview_status_failed',
    });
    expect(getInvalidatedTags()).toEqual([]);
  });
});

describe('getInterviewsAction', () => {
  it('returns the page for the signed-in user', async () => {
    const page = {
      interviews: [
        {
          ...mapInterviewToDTO(INTERVIEW),
          nextStep: null,
          daysWithoutNews: null,
        },
      ],
      nextCursor: INTERVIEW.id,
      total: 11,
    };
    repository.getInterviews.mockResolvedValue(page);

    await expect(
      getInterviewsAction({
        cursor: 'some-cursor',
        pageSize: 20,
        sortBy: { company: 'asc' },
        group: 'closed',
        search: '  acme ',
      }),
    ).resolves.toEqual(page);
    expect(repository.getInterviews).toHaveBeenCalledWith({
      userId: OWNER.id,
      staleAfterDays: OWNER.staleAfterDays,
      cursor: 'some-cursor',
      pageSize: 20,
      sortBy: { company: 'asc' },
      group: 'closed',
      search: 'acme',
    });
  });

  it('applies the default page size to an empty query', async () => {
    await getInterviewsAction({});

    expect(repository.getInterviews).toHaveBeenCalledWith({
      userId: OWNER.id,
      staleAfterDays: OWNER.staleAfterDays,
      pageSize: 10,
    });
  });

  it('ignores a userId and other unknown keys sent by the client', async () => {
    const forgedQuery = {
      pageSize: 10,
      userId: OTHER_USER.id,
      where: { userId: OTHER_USER.id },
    };

    await getInterviewsAction(forgedQuery);

    expect(repository.getInterviews).toHaveBeenCalledTimes(1);
    expect(repository.getInterviews).toHaveBeenCalledWith({
      userId: OWNER.id,
      staleAfterDays: OWNER.staleAfterDays,
      pageSize: 10,
    });
  });

  it.each([
    ['sorting by a non-whitelisted field', { sortBy: { userId: 'asc' } }],
    ['sorting by a relation', { sortBy: { user: { passwordHash: 'asc' } } }],
    ['an unknown sort direction', { sortBy: { company: 'sideways' } }],
    ['a page size over the limit', { pageSize: 101 }],
    ['an unknown status group', { group: 'archived' }],
    ['a very long search', { search: 'x'.repeat(101) }],
    ['a search that is not text', { search: { not: '' } }],
  ])('rejects %s without touching the repository', async (_label, query) => {
    await expect(
      getInterviewsAction(query as InterviewListQueryInput),
    ).rejects.toThrow();
    expectRepositoryNotCalled();
  });
});

describe('getInterviewByIdAction', () => {
  it('returns null when the repository finds no interview', async () => {
    repository.getInterviewById.mockResolvedValue(null);

    await expect(getInterviewByIdAction(MISSING_ID)).resolves.toBeNull();
  });
});

describe('interview reads', () => {
  const byInterview = { interviewId: INTERVIEW.id, userId: OWNER.id };

  it.each([
    {
      name: 'getMetricAction',
      read: () => getMetricAction(),
      query: repository.getMetric,
      args: OWNER.id,
      result: { active: 1, total: 1 },
    },
    {
      name: 'getInterviewByIdAction',
      read: () => getInterviewByIdAction(INTERVIEW.id),
      query: repository.getInterviewById,
      args: { id: INTERVIEW.id, userId: OWNER.id },
      result: mapInterviewToDTO(INTERVIEW),
    },
    {
      name: 'getInterviewNotesAction',
      read: () => getInterviewNotesAction(INTERVIEW.id),
      query: repository.getInterviewNotes,
      args: byInterview,
      result: [buildInterviewNoteRecord()],
    },
    {
      name: 'getInterviewStepsAction',
      read: () => getInterviewStepsAction(INTERVIEW.id),
      query: repository.getInterviewSteps,
      args: byInterview,
      result: [buildInterviewStepRecord()],
    },
  ])(
    '$name returns the data scoped to the signed-in user',
    async ({ read, query, args, result }) => {
      (query as jest.Mock).mockResolvedValue(result);

      await expect(read()).resolves.toEqual(result);
      expect(query).toHaveBeenCalledTimes(1);
      expect(query).toHaveBeenCalledWith(args);
    },
  );

  const reads: [string, () => Promise<unknown>, jest.Mock][] = [
    [
      'getInterviewsAction',
      () => getInterviewsAction({}),
      repository.getInterviews,
    ],
    ['getMetricAction', getMetricAction, repository.getMetric],
    [
      'getInterviewByIdAction',
      () => getInterviewByIdAction(INTERVIEW.id),
      repository.getInterviewById,
    ],
    [
      'getInterviewNotesAction',
      () => getInterviewNotesAction(INTERVIEW.id),
      repository.getInterviewNotes,
    ],
    [
      'getInterviewStepsAction',
      () => getInterviewStepsAction(INTERVIEW.id),
      repository.getInterviewSteps,
    ],
  ];

  it.each(reads)(
    '%s rejects without touching the repository when not authenticated',
    async (_name, read) => {
      signOut();

      await expect(read()).rejects.toThrow('Not authenticated');
      expectRepositoryNotCalled();
    },
  );

  it.each(reads)(
    '%s rejects when the repository throws',
    async (_name, read, query) => {
      query.mockRejectedValue(new Error('db down'));

      await expect(read()).rejects.toThrow('db down');
    },
  );
});
