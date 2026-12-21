'use client';

import { Trash2 } from 'lucide-react';
import { MouseEvent, useCallback, useTransition } from 'react';

import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import Button from '@/components/button';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { ActionResponseBase } from '@/lib/types';

interface DeleteButtonWithConfirmProps {
  onConfirm: () => Promise<ActionResponseBase>;
  className?: string;
  /** Shows a button with this text instead of only the icon. */
  label?: string;
}

export const DeleteButtonWithConfirm = ({
  onConfirm,
  className,
  label,
}: DeleteButtonWithConfirmProps) => {
  const t = useTranslations();
  const [isPending, startTransition] = useTransition();

  const handleDelete = useCallback(
    (evt: MouseEvent) => {
      evt.stopPropagation();
      startTransition(async () => {
        const result = await onConfirm();
        if (!result.success) {
          toast.error(t('generic_errors.delete_failed'), {
            position: 'top-right',
          });
        }
      });
    },
    [onConfirm, t],
  );

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          variant={label ? 'outline' : 'ghost'}
          size={label ? 'sm' : 'icon'}
          aria-label={label ?? t('common.delete')}
          isLoading={isPending}
          className={className}
        >
          <Trash2 className='text-destructive' />
          {label}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('delete_dialog.title')}</AlertDialogTitle>
          <AlertDialogDescription>
            {t('delete_dialog.description')}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>
            {t('common.cancel')}
          </AlertDialogCancel>
          <Button onClick={handleDelete} isLoading={isPending}>
            {t('common.continue')}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
