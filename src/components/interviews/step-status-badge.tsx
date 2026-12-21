import { useTranslations } from 'next-intl';

import { Badge, type BadgeProps } from '@/components/ui/badge';
import { InterviewStepStatus } from '@/lib/validators/interview-step';

const STATUS_VARIANTS: Record<InterviewStepStatus, BadgeProps['variant']> = {
  passed: 'success',
  neutral: 'secondary',
  failed: 'danger',
  canceled: 'secondary',
  scheduled: 'info',
  waiting: 'warning',
};

type StepStatusBadgeProps = {
  status: InterviewStepStatus;
};

export const StepStatusBadge = ({ status }: StepStatusBadgeProps) => {
  const t = useTranslations('interview-step.form.fields.status.values');

  return (
    <Badge
      variant={STATUS_VARIANTS[status] ?? 'default'}
      className='capitalize w-min flex'
    >
      {t.has(status) ? t(status) : status}
    </Badge>
  );
};
