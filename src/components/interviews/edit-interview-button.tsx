import { Pencil } from 'lucide-react';
import { useState } from 'react';

import { useTranslations } from 'next-intl';

import { updateInterviewAction } from '@/actions/interviews';
import { Button } from '@/components/button';
import type { InterviewDTO } from '@/lib/validators/interview';

import { InterviewFormDialog } from './interview-form-dialog';

type EditInterviewButtonProps = {
  interview: InterviewDTO;
};

export const EditInterviewButton = ({
  interview,
}: EditInterviewButtonProps) => {
  const t = useTranslations('interview.detail');
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button variant='outline' size='sm' onClick={() => setIsOpen(true)}>
        <Pencil />
        {t('edit')}
      </Button>
      {isOpen && (
        <InterviewFormDialog
          title={t('edit')}
          description={t('edit_description')}
          interview={interview}
          action={(formData) => updateInterviewAction(interview.id, formData)}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
};
