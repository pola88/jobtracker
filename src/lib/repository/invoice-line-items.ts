import { Prisma } from '@prisma/client';
import { unstable_cache } from 'next/cache';
import 'server-only';

import {
  INVOICE_LINE_ITEMS_SIZE_TAG,
  INVOICE_LINE_ITEMS_TAG,
} from '@/lib/cache-tags';
import { prisma } from '@/lib/prisma';
import {
  cursorPageCacheKey,
  findCursorPage,
} from '@/lib/repository/pagination';
import { UserScoped, UserScopedId } from '@/lib/repository/types';
import {
  InvoiceLineItemDTO,
  InvoiceLineItemFormDTO,
  InvoiceLineItemListQuery,
  mapInvoiceLineItemToDTO,
} from '@/lib/validators/invoice-line-item';

const toInvoiceLineItemData = (data: InvoiceLineItemFormDTO) => ({
  description: data.description,
  quantity: new Prisma.Decimal(data.quantity),
  rate: new Prisma.Decimal(data.rate),
});

interface GetInvoiceLineItemsResult {
  invoiceLineItems: InvoiceLineItemDTO[];
  nextCursor?: string;
}

export const findInvoiceLineItemForUser = async ({
  id,
  userId,
}: UserScopedId) =>
  prisma.invoiceLineItem.findUnique({
    where: { id, userId },
  });

export const deleteInvoiceLineItem = async ({ id, userId }: UserScopedId) =>
  prisma.invoiceLineItem.delete({
    where: { id, userId },
  });

export const getInvoiceLineItems = async ({
  userId,
  ...query
}: UserScoped<InvoiceLineItemListQuery>) =>
  unstable_cache(
    async (): Promise<GetInvoiceLineItemsResult> => {
      const { rows, nextCursor } = await findCursorPage(query, (pageArgs) =>
        prisma.invoiceLineItem.findMany({
          where: { userId },
          orderBy: query.sortBy ?? { updatedAt: 'desc' },
          ...pageArgs,
        }),
      );

      return {
        invoiceLineItems: rows.map(mapInvoiceLineItemToDTO),
        nextCursor,
      };
    },
    cursorPageCacheKey('invoice-line-items-list', userId, query),
    {
      revalidate: false,
      tags: [INVOICE_LINE_ITEMS_TAG],
    },
  )();

export const countInvoiceLineItems = async (userId: string) =>
  unstable_cache(
    async () => {
      return prisma.invoiceLineItem.count({
        where: { userId },
      });
    },
    ['invoice-line-items', userId],
    {
      revalidate: false,
      tags: [INVOICE_LINE_ITEMS_SIZE_TAG],
    },
  )();

export const createInvoiceLineItem = async ({
  userId,
  data,
}: UserScoped<{ data: InvoiceLineItemFormDTO }>) =>
  prisma.invoiceLineItem.create({
    data: {
      ...toInvoiceLineItemData(data),
      userId,
    },
  });
