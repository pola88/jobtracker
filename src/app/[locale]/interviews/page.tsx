import { getMetricAction } from '@/actions/interviews';
import { InterviewsList } from '@/components/interviews-table';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function InterviewsPage() {
  return <InterviewsList counts={await getMetricAction()} />;
}
