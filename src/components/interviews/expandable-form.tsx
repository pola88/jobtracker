'use client';

import { Plus } from 'lucide-react';
import { ReactNode, useState } from 'react';

import { Button } from '@/components/button';

import { Card } from '../card';

type ExpandableFormProps = {
  label: string;
  children: (close: () => void) => ReactNode;
};

/** A dashed button that is replaced by a form until the form calls `close`. */
export function ExpandableForm({ label, children }: ExpandableFormProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (!isOpen) {
    return (
      <div>
        <Button
          variant='dashed'
          onClick={() => setIsOpen(true)}
          size='xlg'
          className='flex items-center justify-start gap-2'
        >
          <Plus className='h4 w-4' /> {label}
        </Button>
      </div>
    );
  }

  return (
    <div>
      <Card className='mb-0'>{children(() => setIsOpen(false))}</Card>
    </div>
  );
}
