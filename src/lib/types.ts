import type { TranslationKey } from '@/i18n/type';

/** The UI translates `message`, so actions don't need to know the language. */
export type ActionResponseBase = {
  success: boolean;
  message?: TranslationKey;
};

/**
 * Result of submitting a form. Unlike the actions, the auth API answers with
 * texts that are already translated, so `message` can also be plain text.
 */
export type SubmitResult = {
  success: boolean;
  message?: string;
};

export type TFunction = (key: string) => string;
