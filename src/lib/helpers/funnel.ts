import type { InterviewStatus, InterviewStepType } from '@prisma/client';

import { isClosed } from '@/lib/helpers/interviews';

export const FUNNEL_DAYS = 90;

export const FUNNEL_STAGES = [
  'no_response',
  'in_process',
  'offers',
  'closed',
] as const;

export type FunnelStage = (typeof FUNNEL_STAGES)[number];

export type FunnelDTO = {
  total: number;
  /** Every application is in exactly one stage. */
  stages: Record<FunnelStage, number>;
  /** From 0 to 1. */
  responseRate: number;
  offerRate: number;
};

export type FunnelInterview = {
  status: InterviewStatus;
  steps: { type: InterviewStepType }[];
};

const OFFER_STATUSES: InterviewStatus[] = ['offer', 'accepted'];

/** Statuses that need an answer from the company. */
const ANSWERED_STATUSES: InterviewStatus[] = [
  ...OFFER_STATUSES,
  'active',
  'rejected',
];

const hasOffer = ({ status, steps }: FunnelInterview) =>
  OFFER_STATUSES.includes(status) || steps.some(({ type }) => type === 'offer');

const hasResponse = ({ status, steps }: FunnelInterview) =>
  ANSWERED_STATUSES.includes(status) ||
  steps.some(({ type }) => type !== 'follow_up');

const getStage = (interview: FunnelInterview): FunnelStage => {
  if (hasOffer(interview)) return 'offers';
  if (isClosed(interview)) return 'closed';
  return hasResponse(interview) ? 'in_process' : 'no_response';
};

export const getFunnel = (interviews: FunnelInterview[]): FunnelDTO => {
  const stages = { no_response: 0, in_process: 0, offers: 0, closed: 0 };
  interviews.forEach((interview) => {
    stages[getStage(interview)] += 1;
  });

  const total = interviews.length;
  const getRate = (count: number) => (total ? count / total : 0);
  return {
    total,
    stages,
    responseRate: getRate(interviews.filter(hasResponse).length),
    offerRate: getRate(stages.offers),
  };
};
