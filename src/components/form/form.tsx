'use client';

import React, { useImperativeHandle } from 'react';
import { FieldValues, useForm } from 'react-hook-form';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { Form as FormComponent } from '@/components/ui/form';
import { useMessage } from '@/i18n/use-message';
import { SubmitResult } from '@/lib/types';

import Button from '../button';
import { FormFields } from './form-fields';
import styles from './styles';
import { FormProps } from './types';

export type FormRef =
  | {
      submit: () => void;
    }
  | undefined;

const FormInner = <T extends FieldValues>(
  {
    id,
    defaultValues,
    onSubmit,
    schema,
    fields,
    render,
    isLoading,
    submitLabel,
    onCancel,
    btnSize = 'default',
    toastMsg,
    skipToast = false,
    basei18nkey,
    afterSubmit,
  }: FormProps<T>,
  ref: React.ForwardedRef<FormRef | undefined>,
) => {
  const t = useTranslations();
  const translateMessage = useMessage();
  const form = useForm<T>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema as any),
    defaultValues,
  });

  const submit = async (data: T): Promise<SubmitResult> => {
    try {
      return await onSubmit(data);
    } catch (error) {
      // The request itself failed, so there is no response to show.
      console.error(error);
      return { success: false, message: 'generic_errors.update_failed' };
    }
  };

  const submitHandler = form.handleSubmit(
    async (data) => {
      const result = await submit(data);
      if (!result.success) {
        form.setError('root', {
          type: 'server',
          message: result.message || 'generic_errors.submit_failed',
        });
      } else if (!skipToast) {
        toast.success(toastMsg || t('common.saved'), {
          position: 'top-right',
          classNames: {
            toast: '!bg-success !text-success-foreground',
          },
        });
      }

      afterSubmit?.(result.success);
    },
    (errors) => {
      if (process.env.NODE_ENV !== 'production') {
        console.error('Form validation errors:', errors);
      }
      afterSubmit?.(false, errors);
    },
  );

  useImperativeHandle(ref, () => ({
    submit: submitHandler,
  }));

  const loadingState = isLoading || form.formState.isSubmitting;
  const rootMessage = form.formState.errors.root?.message;

  return (
    <FormComponent {...form}>
      <form id={id} onSubmit={submitHandler} className={styles.form}>
        {render?.(form)}
        {fields && (
          <FormFields
            form={form}
            fields={fields}
            basei18nkey={`${basei18nkey}.fields`}
          />
        )}
        {rootMessage && (
          <p className='text-sm text-destructive'>
            {translateMessage(rootMessage)}
          </p>
        )}
        {!ref && !id && (
          <div className={styles.footer}>
            {onCancel && (
              <Button
                type='button'
                size={btnSize}
                variant='outline'
                disabled={loadingState}
                onClick={onCancel}
              >
                {t('common.cancel')}
              </Button>
            )}
            <Button
              size={btnSize}
              variant='default'
              isLoading={loadingState}
              type='submit'
            >
              {submitLabel ?? t(`${basei18nkey}.submit`)}
            </Button>
          </div>
        )}
      </form>
    </FormComponent>
  );
};

export const Form = React.forwardRef(FormInner) as <T extends FieldValues>(
  props: FormProps<T> & { ref?: React.Ref<FormRef> },
) => React.ReactElement;

export default Form;
