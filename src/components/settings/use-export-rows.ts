import { useTranslations } from 'next-intl';

import { formatDate } from '@/lib/helpers/date';
import type { InterviewExportDTO } from '@/lib/validators/interview-export';
import type { InterviewStepDTO } from '@/lib/validators/interview-step';

const DATE_FORMAT = 'yyyy-MM-dd';
const DATE_TIME_FORMAT = 'yyyy-MM-dd HH:mm';

/** Rows of the exported file, with its headers first. */
export const useExportRows = () => {
  const t = useTranslations();

  const describeStep = ({
    title,
    status,
    scheduledAt,
    notes,
  }: InterviewStepDTO) =>
    [
      scheduledAt && formatDate(scheduledAt, DATE_TIME_FORMAT),
      title,
      t(`interview-step.form.fields.status.values.${status}`),
      notes,
    ]
      .filter(Boolean)
      .join(' · ');

  const toRow = (interview: InterviewExportDTO) => [
    interview.company,
    interview.position,
    t(`interviews.status.${interview.status}`),
    interview.status === 'saved'
      ? null
      : formatDate(interview.date, DATE_FORMAT),
    interview.link,
    interview.source,
    interview.recruiter,
    interview.recruiterRole,
    t(
      `interview.form.fields.compensationType.values.${interview.compensationType}`,
    ),
    interview.compensationLower,
    interview.compensationUpper,
    interview.currency,
    interview.steps.map(describeStep).join('\n'),
    interview.notes
      .map(
        ({ createdAt, content }) =>
          `${formatDate(createdAt, DATE_FORMAT)} · ${content}`,
      )
      .join('\n'),
  ];

  return (interviews: InterviewExportDTO[]) => [
    [
      t('interviews.columns.company'),
      t('interviews.columns.position'),
      t('interviews.columns.status'),
      t('interviews.columns.date'),
      t('interview.form.fields.link.label'),
      t('interview.form.fields.source.label'),
      t('interview.form.fields.recruiter.label'),
      t('interview.form.fields.recruiterRole.label'),
      t('interview.form.fields.compensationType.label'),
      t('interview.form.fields.compensationLower.label'),
      t('interview.form.fields.compensationUpper.label'),
      t('interview.form.fields.currency.label'),
      t('interview.detail.timeline'),
      t('interview.detail.notes'),
    ],
    ...interviews.map(toRow),
  ];
};
