import { useTranslations } from 'next-intl';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { SelectFieldProps } from './types';

const SelectField = ({
  name,
  value,
  onChange,
  options,
  disabled,
  placeholder,
  basei18nkey,
  id,
  'aria-describedby': describedBy,
  'aria-invalid': isInvalid,
}: SelectFieldProps) => {
  const t = useTranslations(basei18nkey);

  return (
    <Select onValueChange={onChange} defaultValue={value}>
      <SelectTrigger
        id={id}
        aria-describedby={describedBy}
        aria-invalid={isInvalid}
        disabled={disabled}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label ?? t(`${name}.values.${option.value}`)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default SelectField;
