import { cache } from 'react';

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getInterviewByIdAction } from '@/actions/interviews';
import { InterviewDetail } from '@/components/interviews/interview-detail';

type InterviewPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ add?: string; prepare?: string | string[] }>;
};

// The metadata and the page read it in the same request.
const getInterview = cache(getInterviewByIdAction);

export async function generateMetadata({
  params,
}: InterviewPageProps): Promise<Metadata> {
  const interview = await getInterview((await params).id);
  return { title: interview?.company };
}

export default async function InterviewPage({
  params,
  searchParams,
}: InterviewPageProps) {
  const interview = await getInterview((await params).id);
  if (!interview) notFound();

  const { add, prepare } = await searchParams;
  return (
    <InterviewDetail
      key={interview.id}
      interview={interview}
      startsAddingStep={add === 'step'}
      preparedStepId={typeof prepare === 'string' ? prepare : undefined}
    />
  );
}
