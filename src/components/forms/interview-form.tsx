'use client';

import { CompensationType } from '@prisma/client';

import { ActionResponse } from '@/actions/interviews';
import Form from '@/components/form';
import { FormField, RegularField } from '@/components/form/types';
import {
  CURRENCIES,
  InterviewDTO,
  InterviewFormDTO,
  interviewFormSchema,
} from '@/lib/validators/interview';

const getDefaultValues = (interview?: InterviewDTO): InterviewFormDTO => ({
  company: interview?.company ?? '',
  position: interview?.position ?? '',
  recruiter: interview?.recruiter ?? '',
  recruiterRole: interview?.recruiterRole ?? '',
  source: interview?.source ?? '',
  link: interview?.link ?? '',
  date: interview?.date ?? new Date(),
  status: interview?.status ?? 'applied',
  compensationType: interview?.compensationType ?? 'fixed',
  compensationLower: interview?.compensationLower ?? 0,
  compensationUpper: interview?.compensationUpper ?? 0,
  currency: interview?.currency ?? 'USD',
});

const MAIN_FIELDS: FormField<InterviewFormDTO>[] = [
  {
    name: 'link',
    type: 'text',
    fullWidth: true,
  },
  {
    name: 'company',
    type: 'text',
  },
  {
    name: 'position',
    type: 'text',
  },
];

const EXTRA_FIELDS: RegularField<InterviewFormDTO>[] = [
  {
    name: 'recruiter',
    type: 'text',
  },
  {
    name: 'recruiterRole',
    type: 'text',
  },
  {
    name: 'compensationType',
    type: 'select',
    options: Object.values(CompensationType).map((type) => ({
      value: type,
    })),
  },
  {
    name: 'currency',
    type: 'select',
    options: CURRENCIES.map((currency) => ({
      label: currency,
      value: currency,
    })),
  },
  {
    name: 'compensationLower',
    type: 'text',
  },
  {
    name: 'compensationUpper',
    type: 'text',
  },
  {
    name: 'source',
    type: 'text',
  },
  {
    name: 'date',
    type: 'date',
    // It has no application date yet.
    shouldHide: ({ status }) => status === 'saved',
  },
];

const CREATE_FIELDS: FormField<InterviewFormDTO>[] = [
  ...MAIN_FIELDS,
  {
    name: 'status',
    type: 'choice',
    fullWidth: true,
    options: [{ value: 'applied' }, { value: 'saved' }],
  },
  {
    name: 'extra',
    type: 'group',
    fullWidth: true,
    isCollapsible: true,
    fields: EXTRA_FIELDS,
  },
];

// The status is changed from the header of the application.
const EDIT_FIELDS = [...MAIN_FIELDS, ...EXTRA_FIELDS];

type InterviewFormProps = {
  /** For the submit button, which is outside. */
  id: string;
  action: (formData: InterviewFormDTO) => Promise<ActionResponse>;
  /** The application to edit. Without it, the form creates one. */
  interview?: InterviewDTO;
  afterSubmit: (success: boolean) => void;
};

export const InterviewForm = ({
  id,
  action,
  interview,
  afterSubmit,
}: InterviewFormProps) => (
  <Form<InterviewFormDTO>
    id={id}
    basei18nkey='interview.form'
    defaultValues={getDefaultValues(interview)}
    onSubmit={action}
    schema={interviewFormSchema}
    fields={interview ? EDIT_FIELDS : CREATE_FIELDS}
    afterSubmit={afterSubmit}
  />
);

export default InterviewForm;
