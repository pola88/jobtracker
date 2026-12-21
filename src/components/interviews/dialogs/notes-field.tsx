import { useId } from 'react';

import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

type NotesFieldProps = {
  label: string;
  defaultValue?: string;
};

/** The `notes` of a step. */
export const NotesField = ({ label, defaultValue }: NotesFieldProps) => {
  const id = useId();

  return (
    <div className='flex flex-col gap-2'>
      <Label htmlFor={id}>{label}</Label>
      <Textarea id={id} name='notes' defaultValue={defaultValue} />
    </div>
  );
};
