'use client';

import { forwardRef } from 'react';

import { useTranslations } from 'next-intl';

import type { ActionResponse } from '@/actions/interview-steps';
import Form, { type FormRef } from '@/components/form';
import { Field as FieldType } from '@/components/form/types';
import {
  InterviewStepDTO,
  type InterviewStepFormDTO,
  InterviewStepStatus,
  interviewStepFormSchema,
} from '@/lib/validators/interview-step';

const fields: FieldType<InterviewStepFormDTO>[] = [
  {
    name: 'title',
    type: 'text',
    fullWidth: true,
  },
  {
    name: 'scheduledAt',
    type: 'date',
    fullWidth: false,
  },
  {
    name: 'status',
    type: 'select',
    fullWidth: false,
    options: Object.values(InterviewStepStatus).map((type) => ({
      value: type,
    })),
  },
  {
    name: 'notes',
    type: 'textarea',
    fullWidth: true,
  },
];

type InterviewStepFormProps = {
  action: (formData: InterviewStepFormDTO) => Promise<ActionResponse>;
  defaultValues: InterviewStepFormDTO;
  submitLabel?: string;
  onCancel: () => void;
  onSuccess?: (step: InterviewStepDTO) => void;
};

export const InterviewStepForm = forwardRef<FormRef, InterviewStepFormProps>(
  ({ action, defaultValues, submitLabel, onCancel, onSuccess }, ref) => {
    const t = useTranslations('generic_errors');

    const onSubmit = async (data: InterviewStepFormDTO) => {
      try {
        const result = await action(data);
        if (result.success && result.step) {
          onSuccess?.(result.step);
        }
        return result;
      } catch (error) {
        // The request itself failed, so there is no action response to show.
        console.error(error);
        return { success: false, message: t('update_failed') };
      }
    };

    return (
      <Form<InterviewStepFormDTO>
        basei18nkey='interview-step.form'
        ref={ref}
        defaultValues={defaultValues}
        onSubmit={onSubmit}
        schema={interviewStepFormSchema}
        fields={fields}
        submitLabel={submitLabel}
        onCancel={onCancel}
        btnSize='sm'
      />
    );
  },
);

InterviewStepForm.displayName = 'InterviewStepForm';
