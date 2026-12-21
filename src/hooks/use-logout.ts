import { useTransition } from 'react';

import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { useRouter } from '@/i18n/navigation';

const requestLogout = async () => {
  try {
    const response = await fetch('/api/auth/logout', { method: 'POST' });
    return response.ok;
  } catch (error) {
    console.error(error);
    return false;
  }
};

export const useLogout = () => {
  const t = useTranslations('sidebar');
  const router = useRouter();
  const [isLoggingOut, startTransition] = useTransition();

  const logout = () =>
    startTransition(async () => {
      if (!(await requestLogout())) {
        toast.error(t('logout_failed'), { position: 'top-right' });
        return;
      }
      router.replace('/login');
      router.refresh();
    });

  return { logout, isLoggingOut };
};
