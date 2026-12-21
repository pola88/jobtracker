import { getTranslations } from 'next-intl/server';

import { Card } from '@/components/card';
import { InterviewsTable } from '@/components/interviews-table';
import { AddApplicationBtn } from '@/components/interviews/add-application-button';
import { Metrics } from '@/components/interviews/metrics';
import { PageHeader } from '@/components/layout/page-header';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function InterviewsPage() {
  const t = await getTranslations('interviews.page');

  return (
    <>
      <PageHeader
        title={t('title')}
        description={t('description')}
        actions={<AddApplicationBtn />}
      />
      <div className='px-5 py-7 md:px-8'>
        <Metrics />
        <Card
          title={t('table.title')}
          description={t('table.description')}
          noBorder
        >
          <InterviewsTable />
        </Card>
      </div>
    </>
  );
}
