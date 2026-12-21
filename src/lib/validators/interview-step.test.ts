/** @jest-environment node */
import { InterviewStepStatus } from '@prisma/client';

import { buildInterviewStepRecord } from '@/test-utils/prisma-fixtures';

import {
  interviewStepBaseSchema,
  interviewStepFormSchema,
  mapInterviewStepToDTO,
} from './interview-step';

const buildStep = (overrides: Record<string, unknown> = {}) => ({
  type: 'interview',
  title: 'Tech screen',
  status: InterviewStepStatus.scheduled,
  scheduledAt: '2024-05-01T10:00:00.000Z',
  ...overrides,
});

describe('interviewStepFormSchema', () => {
  it('accepts a valid step and coerces scheduledAt to a Date', () => {
    const result = interviewStepFormSchema.parse(buildStep());

    expect(result.scheduledAt).toEqual(new Date('2024-05-01T10:00:00.000Z'));
  });

  it('rejects a title shorter than 2 characters', () => {
    const result = interviewStepFormSchema.safeParse(buildStep({ title: 'a' }));

    expect(result.error?.issues[0]).toMatchObject({
      path: ['title'],
      message: 'validation.title_required',
    });
  });

  it.each(Object.values(InterviewStepStatus))(
    'accepts status "%s"',
    (status) => {
      expect(
        interviewStepFormSchema.safeParse(buildStep({ status })).success,
      ).toBe(true);
    },
  );

  it('rejects an unknown status', () => {
    const result = interviewStepFormSchema.safeParse(
      buildStep({ status: 'done' }),
    );

    expect(result.error?.issues[0].message).toBe('validation.status_invalid');
  });

  it('rejects an unparseable scheduledAt', () => {
    expect(
      interviewStepFormSchema.safeParse(buildStep({ scheduledAt: 'nope' }))
        .success,
    ).toBe(false);
  });

  it('accepts a missing date as null', () => {
    expect(
      interviewStepFormSchema.parse(buildStep({ scheduledAt: null }))
        .scheduledAt,
    ).toBeNull();
  });

  it('trims notes', () => {
    expect(
      interviewStepFormSchema.parse(buildStep({ notes: '  bring laptop  ' }))
        .notes,
    ).toBe('bring laptop');
  });

  it.each([undefined, '', '   '])('turns notes %p into undefined', (notes) => {
    expect(interviewStepFormSchema.parse(buildStep({ notes })).notes).toBe(
      undefined,
    );
  });

  it('strips id and interviewId from the output', () => {
    const result = interviewStepFormSchema.parse(
      buildStep({ id: 'x', interviewId: 'y' }),
    );

    expect(result).not.toHaveProperty('id');
    expect(result).not.toHaveProperty('interviewId');
  });
});

describe('interviewStepBaseSchema', () => {
  it('rejects a non-uuid interviewId', () => {
    const result = interviewStepBaseSchema.safeParse(
      buildStep({
        id: '3f1c2b9a-8d4e-4f6a-9b1c-2d3e4f5a6b7c',
        interviewId: 'nope',
      }),
    );

    expect(result.error?.issues[0].message).toBe(
      'validation.interview_id_invalid',
    );
  });
});

describe('mapInterviewStepToDTO', () => {
  it('returns only the DTO fields', () => {
    expect(mapInterviewStepToDTO(buildInterviewStepRecord())).toEqual({
      id: 'clstep0000000000000000001',
      interviewId: 'clint00000000000000000001',
      type: 'interview',
      title: 'Technical interview',
      status: 'scheduled',
      scheduledAt: new Date('2024-03-05T15:00:00.000Z'),
      notes: undefined,
    });
  });

  it('keeps a missing date as null instead of 1970', () => {
    const step = buildInterviewStepRecord({ scheduledAt: null });

    expect(mapInterviewStepToDTO(step).scheduledAt).toBeNull();
  });
});
