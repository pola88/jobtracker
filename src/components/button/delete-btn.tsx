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
}

interface DeleteButtonProps {
  isPending?: boolean;
  className?: string;
  onClick?: () => void;
}

export const DeleteButtonWithConfirm = ({
  onConfirm,
  className,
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
          variant='ghost'
          size='icon'
          isLoading={isPending}
          className={className}
        >
          <Trash2 className='text-destructive' />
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

export const DeleteButton = ({
  isPending,
  className,
  onClick,
}: DeleteButtonProps) => {
  return (
    <Button
      type='button'
      variant='ghost'
      size='icon'
      isLoading={isPending}
      className={className}
      {...(onClick ? { onClick } : {})}
    >
      <Trash2 className='text-destructive' />
    </Button>
  );
};
