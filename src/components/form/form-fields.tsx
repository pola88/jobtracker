import { FieldValues, UseFormReturn } from 'react-hook-form';

import { useTranslations } from 'next-intl';

import Field from './field';
import styles, { groupColumnsClass } from './styles';
import {
  FormField,
  FormFieldsTranslationKey,
  GroupField,
  RegularField,
} from './types';

type FormFieldsProps<T extends FieldValues> = {
  form: UseFormReturn<T>;
  fields: FormField<T>[];
  basei18nkey: FormFieldsTranslationKey;
  isNested?: boolean;
};

type GroupProps<T extends FieldValues> = Omit<FormFieldsProps<T>, 'fields'> & {
  group: GroupField<T>;
};

const isGroup = <T extends FieldValues>(
  field: FormField<T>,
): field is GroupField<T> => field.type === 'group';

const getContainerClass = (fullWidth?: boolean) =>
  fullWidth ? styles.fieldFullWidth : styles.field;

const Group = <T extends FieldValues>({
  form,
  group,
  basei18nkey,
  isNested,
}: GroupProps<T>) => {
  const t = useTranslations(basei18nkey);
  const labelKey = `${group.name}.label`;
  const wrapperClass = group.fullWidth
    ? styles.fieldFullWidth
    : styles.groupWrapper;

  return (
    <div className={isNested ? undefined : wrapperClass}>
      {t.has(labelKey) && (
        <div className={styles.groupLabel}>{t(labelKey)}</div>
      )}
      <div
        className={`${styles.groupGrid} ${groupColumnsClass[group.columns ?? 2]}`}
      >
        <FormFields
          form={form}
          fields={group.fields}
          basei18nkey={basei18nkey}
          isNested
        />
      </div>
    </div>
  );
};

/** Renders the configured fields, with the texts found under `basei18nkey`. */
export const FormFields = <T extends FieldValues>({
  form,
  fields,
  basei18nkey,
  isNested,
}: FormFieldsProps<T>) =>
  fields.map((field) => {
    if (isGroup(field)) {
      return (
        <Group
          key={field.name}
          form={form}
          group={field}
          basei18nkey={basei18nkey}
          isNested={isNested}
        />
      );
    }

    const containerClass = getContainerClass(field.fullWidth);
    if (field.type === 'spacer') {
      return (
        <div key={field.name} className={containerClass} aria-hidden='true' />
      );
    }

    return (
      <div key={field.name} className={containerClass}>
        <Field
          form={form}
          basei18nkey={basei18nkey}
          {...(field as RegularField<T>)}
        />
      </div>
    );
  });
