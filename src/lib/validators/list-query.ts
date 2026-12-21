import { z } from 'zod';

export const MAX_PAGE_SIZE = 100;
export const DEFAULT_PAGE_SIZE = 10;

const sortDirectionSchema = z.enum(['asc', 'desc']);

/**
 * Schema for paginated list queries coming from the client.
 * Only whitelisted fields can be used for sorting so arbitrary
 * Prisma `orderBy` objects never reach the database layer.
 */
export const createListQuerySchema = <TField extends string>(
  sortableFields: readonly [TField, ...TField[]],
  defaultPageSize = DEFAULT_PAGE_SIZE,
) =>
  z.object({
    cursor: z.string().min(1).max(64).nullish(),
    pageSize: z
      .number()
      .int()
      .min(1)
      .max(MAX_PAGE_SIZE)
      .default(defaultPageSize),
    sortBy: z
      .partialRecord(z.enum(sortableFields), sortDirectionSchema)
      .optional(),
  });
