'use server';

import { updateTag } from 'next/cache';

import { requireCurrentUser } from '@/lib/auth';
import {
  INVOICE_LINE_ITEMS_SIZE_TAG,
  INVOICE_LINE_ITEMS_TAG,
} from '@/lib/cache-tags';
import {
  countInvoiceLineItems,
  createInvoiceLineItem as createInvoiceLineItemInDb,
  deleteInvoiceLineItem,
  findInvoiceLineItemForUser,
  getInvoiceLineItems,
} from '@/lib/repository/invoice-line-items';
import { ActionResponseBase } from '@/lib/types';
import {
  InvoiceLineItemDTO,
  InvoiceLineItemFormDTO,
  InvoiceLineItemListQueryInput,
  invoiceLineItemFormSchema,
  invoiceLineItemListQuerySchema,
  mapInvoiceLineItemToDTO,
} from '@/lib/validators/invoice-line-item';

export type ActionResponse = ActionResponseBase & {
  invoiceLineItem?: InvoiceLineItemDTO;
};

export const getInvoiceLineItemsAction = async (
  query: InvoiceLineItemListQueryInput,
) => {
  const user = await requireCurrentUser();
  const parsed = invoiceLineItemListQuerySchema.parse(query);

  return getInvoiceLineItems({ ...parsed, userId: user.id });
};

export const countInvoiceLineItemsAction = async () => {
  const user = await requireCurrentUser();

  return countInvoiceLineItems(user.id);
};

export const deleteInvoiceLineItemAction = async (id: string) => {
  try {
    if (!id) {
      throw new Error('Invalid id');
    }

    const user = await requireCurrentUser();

    const invoiceLineItem = await findInvoiceLineItemForUser({
      id,
      userId: user.id,
    });

    if (!invoiceLineItem) {
      return;
    }

    await deleteInvoiceLineItem({ id, userId: user.id });

    updateTag(INVOICE_LINE_ITEMS_TAG);
    updateTag(INVOICE_LINE_ITEMS_SIZE_TAG);
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const createInvoiceLineItem = async (
  formData: InvoiceLineItemFormDTO,
): Promise<ActionResponse> => {
  try {
    const parsed = invoiceLineItemFormSchema.safeParse(formData);
    if (!parsed.success) {
      return { success: false, message: 'Invalid data' };
    }

    const user = await requireCurrentUser();
    const invoiceLineItem = await createInvoiceLineItemInDb({
      userId: user.id,
      data: parsed.data,
    });

    updateTag(INVOICE_LINE_ITEMS_TAG);
    updateTag(INVOICE_LINE_ITEMS_SIZE_TAG);

    return {
      success: true,
      message: 'Created',
      invoiceLineItem: mapInvoiceLineItemToDTO(invoiceLineItem),
    };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'Could not create the line item' };
  }
};
