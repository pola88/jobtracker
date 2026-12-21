'use client';

import { forwardRef } from 'react';

import type { ActionResponse } from '@/actions/interview-steps';
import Form, { type FormRef } from '@/components/form';
import { FormField } from '@/components/form/types';
import {
  InterviewStepDTO,
  type InterviewStepFormDTO,
  InterviewStepStatus,
  InterviewStepType,
  interviewStepFormSchema,
} from '@/lib/validators/interview-step';

const fields: FormField<InterviewStepFormDTO>[] = [
  {
    name: 'type',
    type: 'select',
    fullWidth: true,
    options: Object.values(InterviewStepType).map((type) => ({ value: type })),
  },
  {
    name: 'title',
    type: 'text',
    fullWidth: true,
  },
  {
    name: 'scheduledAt',
    type: 'datetime',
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
    const onSubmit = async (data: InterviewStepFormDTO) => {
      const result = await action(data);
      if (result.success && result.step) {
        onSuccess?.(result.step);
      }
      return result;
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
