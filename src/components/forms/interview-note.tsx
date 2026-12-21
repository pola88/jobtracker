'use client';

import { forwardRef } from 'react';

import type { ActionResponse } from '@/actions/interview-notes';
import Form, { type FormRef } from '@/components/form';
import { FormField } from '@/components/form/types';
import {
  InterviewNoteDTO,
  InterviewNoteFormDTO,
  interviewNoteFormSchema,
} from '@/lib/validators/interview-note';

const DEFAULT_VALUES: InterviewNoteFormDTO = {
  content: '',
};

const fields: FormField<InterviewNoteFormDTO>[] = [
  {
    name: 'content',
    type: 'textarea',
    fullWidth: true,
  },
];

type InterviewNoteFormProps = {
  action: (formData: InterviewNoteFormDTO) => Promise<ActionResponse>;
  defaultValues?: InterviewNoteFormDTO;
  submitLabel?: string;
  onCancel: () => void;
  onSuccess?: (note: InterviewNoteDTO) => void;
};

export const InterviewNoteForm = forwardRef<FormRef, InterviewNoteFormProps>(
  (
    {
      action,
      defaultValues = DEFAULT_VALUES,
      submitLabel,
      onCancel,
      onSuccess,
    },
    ref,
  ) => {
    const onSubmit = async (data: InterviewNoteFormDTO) => {
      const result = await action(data);
      if (result.success && result.note) {
        onSuccess?.(result.note);
      }
      return result;
    };

    return (
      <Form<InterviewNoteFormDTO>
        basei18nkey='interview-notes.form'
        ref={ref}
        defaultValues={defaultValues}
        onSubmit={onSubmit}
        schema={interviewNoteFormSchema}
        fields={fields}
        submitLabel={submitLabel}
        onCancel={onCancel}
        btnSize='sm'
      />
    );
  },
);

InterviewNoteForm.displayName = 'InterviewNoteForm';
