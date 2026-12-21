import { useTranslations } from 'next-intl';

import { ChoiceGroup } from '../choice-group';
import type { SelectFieldProps } from './types';

type ChoiceFieldProps = SelectFieldProps & { label: string };

/** Like a select, with every option in sight. */
export const ChoiceField = ({
  name,
  label,
  value,
  onChange,
  options,
  basei18nkey,
}: ChoiceFieldProps) => {
  const t = useTranslations(basei18nkey);

  return (
    <ChoiceGroup
      name={name}
      label={label}
      value={value}
      onChange={onChange}
      options={options.map((option) => ({
        value: option.value,
        label: option.label ?? t(`${name}.values.${option.value}`),
      }))}
    />
  );
};
