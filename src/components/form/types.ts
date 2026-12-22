import type {
  HTMLInputAutoCompleteAttribute,
  HTMLInputTypeAttribute,
} from 'react';
import {
  DefaultValues,
  FieldErrors,
  FieldValues,
  Path,
  UseFormReturn,
} from 'react-hook-form';

import { ZodSchema } from 'zod';

import { TranslationKey } from '@/i18n/type';
import { SubmitResult } from '@/lib/types';

import { ButtonProps } from '../ui/button';

export type SelectFieldOption = {
  label?: string;
  value: string;
};

type BaseFieldProps<T extends FieldValues> = {
  name: Path<T>;
  label?: string;
  placeholder?: string;
  fullWidth?: boolean;
  autoComplete?: HTMLInputAutoCompleteAttribute;
  options?: SelectFieldOption[];
  shouldHide?: (values: T) => boolean;
  checkIfDisabled?: (values: T) => boolean;
};

type TextFieldProps<T extends FieldValues> = BaseFieldProps<T> & {
  type: HTMLInputTypeAttribute;
};

type TextareaFieldProps<T extends FieldValues> = BaseFieldProps<T> & {
  type: 'textarea';
};

type SelectFieldVariant<T extends FieldValues> = BaseFieldProps<T> & {
  type: 'select' | 'choice';
  options: SelectFieldOption[];
};

export type RegularField<T extends FieldValues> =
  | TextFieldProps<T>
  | TextareaFieldProps<T>
  | SelectFieldVariant<T>;

export type SpacerField = {
  name: string;
  type: 'spacer';
  fullWidth?: boolean;
};

export type GroupField<T extends FieldValues> = {
  name: string;
  type: 'group';
  fields: Array<RegularField<T> | GroupField<T>>;
  columns?: 1 | 2 | 3 | 4;
  fullWidth?: boolean;
  /** Starts closed. Its label is the text that opens it. */
  isCollapsible?: boolean;
};

export type FormField<T extends FieldValues> =
  | RegularField<T>
  | SpacerField
  | GroupField<T>;

export type FormTranslationKey = Extract<TranslationKey, `${string}.form`>;
export type FormFieldsTranslationKey = `${FormTranslationKey}.fields`;

export type FieldProps<T extends FieldValues> = RegularField<T> & {
  form: UseFormReturn<T>;
  basei18nkey: FormFieldsTranslationKey;
};

export type FormProps<T extends FieldValues> = {
  /** Replaces the footer: a button outside submits it with its `form` attribute. */
  id?: string;
  defaultValues: DefaultValues<T>;
  onSubmit: (data: T) => Promise<SubmitResult>;
  schema: ZodSchema<T>;
  fields?: FormField<T>[];
  render?: (form: UseFormReturn<T>) => React.ReactNode;
  isLoading?: boolean;
  submitLabel?: string;
  onCancel?: () => void;
  btnSize?: ButtonProps['size'];
  toastMsg?: string;
  skipToast?: boolean;
  afterSubmit?: (success: boolean, errors?: FieldErrors<T>) => void;
  /** Holds the `submit` text and the texts of the `fields`. */
  basei18nkey: FormTranslationKey;
};

/** Set by `FormControl`, to connect the field with its label and error. */
type FormControlProps = {
  id?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
};

export type SelectFieldProps = FormControlProps & {
  name: string;
  basei18nkey: FormFieldsTranslationKey;
  value: string;
  onChange: (value: string) => void;
  options: SelectFieldOption[];
  disabled?: boolean;
  placeholder?: string;
};

export type DateFieldProps = FormControlProps & {
  value?: Date | null;
  onChange: (value?: Date) => void;
  disabled?: boolean;
  className?: string;
};
