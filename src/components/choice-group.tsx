type ChoiceGroupProps<T extends string> = {
  /** Name of the field in the form. */
  name: string;
  label: string;
  options: readonly { value: T; label: string }[];
  /** Leave it out, with `onChange`, to read the choice from the form data. */
  value?: T;
  onChange?: (value: T) => void;
};

/** Required single choice, shown as a row of buttons. */
export const ChoiceGroup = <T extends string>({
  name,
  label,
  options,
  value,
  onChange,
}: ChoiceGroupProps<T>) => (
  <fieldset>
    <legend className='mb-2 text-sm font-semibold'>{label}</legend>
    <div className='flex flex-wrap gap-2'>
      {options.map((option) => (
        <label
          key={option.value}
          className='flex cursor-pointer items-center gap-2 rounded-md border border-input px-3 py-2 text-sm font-semibold has-checked:border-primary has-checked:bg-accent has-checked:text-accent-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring'
        >
          <input
            type='radio'
            name={name}
            value={option.value}
            required
            checked={value === undefined ? undefined : option.value === value}
            onChange={onChange && (() => onChange(option.value))}
            className='accent-primary outline-none'
          />
          {option.label}
        </label>
      ))}
    </div>
  </fieldset>
);
