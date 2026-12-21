import {
  type InterviewStepDTO,
  mapInterviewStepToDTO,
} from '@/lib/validators/interview-step';
import { buildInterviewStepRecord } from '@/test-utils/prisma-fixtures';

import {
  getLastStepDate,
  getStepProgress,
  sortStepsNewestFirst,
} from './steps';

const NOW = new Date('2024-03-10T12:00:00.000Z');

const buildStep = (
  id: string,
  status: InterviewStepDTO['status'],
  day: string | null,
) =>
  mapInterviewStepToDTO(
    buildInterviewStepRecord({
      id,
      status,
      scheduledAt: day ? new Date(`${day}T15:00:00.000Z`) : null,
    }),
  );

const SCREENING = buildStep('screening', 'passed', '2024-03-01');
const MANAGER = buildStep('manager', 'passed', '2024-03-05');
const TECHNICAL = buildStep('technical', 'scheduled', '2024-03-12');
const FINAL = buildStep('final', 'scheduled', null);
const CANCELED = buildStep('canceled', 'canceled', '2024-03-08');
const OLD_UNDATED = buildStep('old', 'passed', null);

const ALL = [MANAGER, FINAL, CANCELED, SCREENING, OLD_UNDATED, TECHNICAL];

beforeEach(() => jest.useFakeTimers({ now: NOW }));
afterEach(() => jest.useRealTimers());

describe('sortStepsNewestFirst', () => {
  it('puts pending steps without a date first and finished ones last', () => {
    expect(sortStepsNewestFirst(ALL).map(({ id }) => id)).toEqual([
      'final',
      'technical',
      'canceled',
      'manager',
      'screening',
      'old',
    ]);
  });

  it('does not change the original list', () => {
    const steps = [SCREENING, MANAGER];
    sortStepsNewestFirst(steps);
    expect(steps).toEqual([SCREENING, MANAGER]);
  });
});

describe('getStepProgress', () => {
  it('points at the first pending step and skips canceled ones', () => {
    const { segments, current } = getStepProgress(ALL);

    expect(segments.map(({ id, state }) => [id, state])).toEqual([
      ['old', 'done'],
      ['screening', 'done'],
      ['manager', 'done'],
      ['technical', 'current'],
      ['final', 'upcoming'],
    ]);
    expect(current).toEqual({ step: TECHNICAL, position: 4 });
  });

  it('has no current step when all of them have a result', () => {
    expect(getStepProgress([SCREENING, MANAGER]).current).toBeUndefined();
  });

  it('is empty without steps', () => {
    expect(getStepProgress([])).toEqual({ segments: [], current: undefined });
  });
});

describe('getLastStepDate', () => {
  it('ignores canceled and future steps', () => {
    expect(getLastStepDate(ALL)).toEqual(MANAGER.scheduledAt);
  });

  it('is undefined when nothing happened yet', () => {
    expect(getLastStepDate([TECHNICAL, FINAL])).toBeUndefined();
  });
});
