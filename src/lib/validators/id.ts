import { z } from 'zod';

/**
 * Prisma generates cuid() ids. uuids are still accepted so existing
 * callers that already send them keep validating.
 */
export const entityIdSchema = (message?: string) =>
  z.union([z.cuid(), z.uuid()], { error: message });
