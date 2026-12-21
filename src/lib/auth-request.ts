import type { ZodType } from 'zod';

import { SubmitResult } from '@/lib/types';

type AuthEndpoint = '/api/auth/login' | '/api/auth/register';

/** Validates the values and posts only the parsed fields from the browser. */
export async function postAuthRequest<TValues>(
  endpoint: AuthEndpoint,
  schema: ZodType<TValues>,
  values: TValues,
): Promise<SubmitResult> {
  try {
    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      return { success: false, message: 'generic_errors.invalid_fields' };
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed.data),
    });

    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      return { success: false, message: payload?.message };
    }
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'generic_errors.request_failed' };
  }
}
