import { useTranslations } from 'next-intl';

/**
 * Translates the messages of server actions, which are translation keys. The
 * auth API already answers in the active language, so its texts stay as they are.
 */
export const useMessage = () => {
  const t = useTranslations();
  return (message: string) => (t.has(message) ? t(message) : message);
};
