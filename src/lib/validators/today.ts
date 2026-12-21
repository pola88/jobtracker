import type { Interview, InterviewStep } from '@prisma/client';

import { getDaysSince } from '@/lib/helpers/date';
import type { FunnelDTO } from '@/lib/helpers/funnel';
import { getStepProgress } from '@/lib/helpers/steps';
import {
  type InterviewStepDTO,
  mapInterviewStepToDTO,
} from '@/lib/validators/interview-step';

type InterviewSummary = Pick<
  Interview,
  'id' | 'company' | 'position' | 'status'
>;

/** A step with a date and no result, with its place in the process. */
export type AgendaItemDTO = {
  step: InterviewStepDTO & { scheduledAt: Date };
  interview: InterviewSummary;
  /** Null for the ones that aren't part of the process, like a follow-up. */
  position: number | null;
  totalSteps: number;
};

export type StalledInterviewDTO = InterviewSummary & {
  updatedAt: Date;
  /** Suggest marking it as ghosted instead of a follow-up. */
  suggestsGhosted: boolean;
};

export type TodayDTO = {
  staleAfterDays: number;
  agenda: AgendaItemDTO[];
  stalled: StalledInterviewDTO[];
  funnel: FunnelDTO;
};

export function mapInterviewToAgendaItems({
  steps,
  ...interview
}: InterviewSummary & { steps: InterviewStep[] }): AgendaItemDTO[] {
  const stepDTOs = steps.map(mapInterviewStepToDTO);
  const { segments } = getStepProgress(stepDTOs);

  return stepDTOs.flatMap((step) => {
    const { scheduledAt } = step;
    if (step.status !== 'scheduled' || !scheduledAt) return [];

    const index = segments.findIndex(({ id }) => id === step.id);
    return {
      step: { ...step, scheduledAt },
      interview,
      position: index === -1 ? null : index + 1,
      totalSteps: segments.length,
    };
  });
}

export function mapInterviewToStalledDTO(
  {
    steps: [lastStep],
    ...interview
  }: InterviewSummary &
    Pick<Interview, 'updatedAt'> & {
      steps: Pick<InterviewStep, 'type'>[];
    },
  ghostedAfterDays: number,
): StalledInterviewDTO {
  return {
    ...interview,
    // A second message is unlikely to help after a follow-up or a long silence.
    suggestsGhosted:
      lastStep?.type === 'follow_up' ||
      getDaysSince(interview.updatedAt) >= ghostedAfterDays,
  };
}
