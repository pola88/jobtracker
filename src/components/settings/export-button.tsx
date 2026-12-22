import { Download } from 'lucide-react';
import { useTransition } from 'react';

import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { exportInterviewsAction } from '@/actions/interviews';
import { Button } from '@/components/button';
import { buildCsv } from '@/lib/helpers/csv';
import { formatDate } from '@/lib/helpers/date';

import { useExportRows } from './use-export-rows';

/** Without it, Excel doesn't read the accents. */
const BYTE_ORDER_MARK = '\uFEFF';

const downloadFile = (content: string, fileName: string) => {
  const url = URL.createObjectURL(
    new Blob([content], { type: 'text/csv;charset=utf-8' }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
};

export const ExportButton = () => {
  const t = useTranslations();
  const getRows = useExportRows();
  const [isPending, startTransition] = useTransition();

  const handleExport = () =>
    startTransition(async () => {
      try {
        const rows = getRows(await exportInterviewsAction());
        downloadFile(
          BYTE_ORDER_MARK + buildCsv(rows),
          `jobtrack-${formatDate(new Date(), 'yyyy-MM-dd')}.csv`,
        );
      } catch (error) {
        console.error(error);
        toast.error(t('generic_errors.load_failed'), { position: 'top-right' });
      }
    });

  return (
    <Button
      variant='outline'
      size='sm'
      onClick={handleExport}
      isLoading={isPending}
    >
      <Download />
      {t('settings.data.export')}
    </Button>
  );
};
