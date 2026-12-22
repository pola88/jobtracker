import { FormEvent, ReactNode, useState, useTransition } from 'react';

import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { Button } from '@/components/button';
import type { ButtonProps } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useMessage } from '@/i18n/use-message';
import type { ActionResponseBase } from '@/lib/types';

type ActionDialogProps = {
  /** Text of the button that opens it. */
  triggerLabel: string;
  triggerVariant?: ButtonProps['variant'];
  title: string;
  description: string;
  submitLabel: string;
  submitVariant?: ButtonProps['variant'];
  /** Shown once it succeeds, instead of "Saved". */
  successMessage?: string;
  /** Fields of the form. */
  children: ReactNode;
  onSubmit: (formData: FormData) => Promise<ActionResponseBase>;
};

/** Button that opens a short form, and closes it once the action succeeds. */
export const ActionDialog = ({
  triggerLabel,
  triggerVariant = 'outline',
  title,
  description,
  submitLabel,
  submitVariant,
  successMessage,
  children,
  onSubmit,
}: ActionDialogProps) => {
  const t = useTranslations();
  const translateMessage = useMessage();
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleOpenChange = (open: boolean) => {
    setError(null);
    setIsOpen(open);
  };

  const submit = async (formData: FormData): Promise<ActionResponseBase> => {
    try {
      return await onSubmit(formData);
    } catch (submitError) {
      // The request itself failed, so there is no response to show.
      console.error(submitError);
      return { success: false };
    }
  };

  const handleSubmit = (evt: FormEvent<HTMLFormElement>) => {
    evt.preventDefault();
    const formData = new FormData(evt.currentTarget);
    startTransition(async () => {
      const { success, message } = await submit(formData);
      if (!success) {
        setError(message ?? 'generic_errors.update_failed');
        return;
      }
      setIsOpen(false);
      toast.success(successMessage ?? t('common.saved'), {
        position: 'top-right',
      });
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant={triggerVariant} size='sm'>
          {triggerLabel}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className='wrap-anywhere'>
            {description}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className='flex flex-col gap-4'>
          {children}
          {error && (
            <p role='alert' className='text-sm text-destructive'>
              {translateMessage(error)}
            </p>
          )}
          <DialogFooter className='gap-2 sm:space-x-0'>
            <DialogClose asChild>
              <Button type='button' variant='outline' disabled={isPending}>
                {t('common.cancel')}
              </Button>
            </DialogClose>
            <Button type='submit' variant={submitVariant} isLoading={isPending}>
              {submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
