import { useLocale, useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { Link, useRouter } from '@/i18n/navigation';
import { formatDate, formatDayAndTime, isPast } from '@/lib/helpers/date';
import { getApplicationName } from '@/lib/helpers/interviews';
import { cn } from '@/lib/utils';
import type { AgendaItemDTO } from '@/lib/validators/today';

import { StepResultDialog } from '../interviews/dialogs/step-result-dialog';

type AgendaItemProps = {
  item: AgendaItemDTO;
};

export const AgendaItem = ({ item }: AgendaItemProps) => {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const { step, interview, position, totalSteps } = item;
  const { scheduledAt } = step;
  const href = `/interviews/${interview.id}`;
  const isOverdue = isPast(scheduledAt);
  const when = formatDayAndTime(scheduledAt, locale);

  const details = [
    interview.position,
    position && t('interview.detail.step_of', { position, total: totalSteps }),
  ].filter(Boolean);

  return (
    <>
      <div
        aria-hidden='true'
        className='flex size-13 shrink-0 flex-col items-center justify-center rounded-md bg-accent leading-tight'
      >
        <span className='text-[11px] font-bold text-accent-foreground uppercase'>
          {formatDate(scheduledAt, { weekday: 'short' }, locale)}
        </span>
        <span className='text-lg font-bold'>{scheduledAt.getDate()}</span>
      </div>
      <div className='min-w-40 flex-1'>
        <Link
          href={href}
          prefetch={false}
          className='font-semibold wrap-anywhere hover:underline'
        >
          {step.title} · {interview.company}
        </Link>
        <p className='text-sm text-muted-foreground wrap-anywhere'>
          <span
            className={cn(
              'inline-block first-letter:uppercase',
              isOverdue && 'font-semibold text-warning-foreground',
            )}
          >
            {when}
          </span>
          {details.map((detail) => ` · ${detail}`)}
        </p>
      </div>
      {isOverdue || step.type === 'offer' ? (
        <StepResultDialog
          step={step}
          interviewStatus={interview.status}
          description={`${step.title} · ${getApplicationName(interview)} · ${when}`}
          onAddNext={() => router.push(`${href}?add=step`)}
        />
      ) : (
        <Button asChild variant='outline' size='sm'>
          <Link href={`${href}?prepare=${step.id}`} prefetch={false}>
            {t('today.prepare')}
          </Link>
        </Button>
      )}
    </>
  );
};
