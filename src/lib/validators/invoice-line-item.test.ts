/** @jest-environment node */
import { buildInvoiceLineItemRecord } from '@/test-utils/prisma-fixtures';

import {
  invoiceLineItemFormSchema,
  invoiceLineItemListQuerySchema,
  mapInvoiceLineItemToDTO,
} from './invoice-line-item';

describe('invoiceLineItemFormSchema', () => {
  it('coerces numeric strings for quantity and rate', () => {
    expect(
      invoiceLineItemFormSchema.parse({
        description: 'Consulting',
        quantity: '2',
        rate: '150.5',
      }),
    ).toEqual({ description: 'Consulting', quantity: 2, rate: 150.5 });
  });

  it('rejects an empty description', () => {
    expect(
      invoiceLineItemFormSchema.safeParse({
        description: '',
        quantity: 1,
        rate: 1,
      }).success,
    ).toBe(false);
  });

  it.each([
    ['quantity', { quantity: 0, rate: 1 }],
    ['rate', { quantity: 1, rate: 0 }],
    ['quantity', { quantity: 0.5, rate: 1 }],
    ['rate', { quantity: 1, rate: 'abc' }],
  ])('rejects an invalid %s (%p)', (field, values) => {
    const result = invoiceLineItemFormSchema.safeParse({
      description: 'x',
      ...values,
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual([field]);
  });

  it('accepts the minimum value of 1 for quantity and rate', () => {
    expect(
      invoiceLineItemFormSchema.safeParse({
        description: 'x',
        quantity: 1,
        rate: 1,
      }).success,
    ).toBe(true);
  });
});

describe('invoiceLineItemListQuerySchema', () => {
  it('allows sorting by rate', () => {
    expect(
      invoiceLineItemListQuerySchema.safeParse({ sortBy: { rate: 'desc' } })
        .success,
    ).toBe(true);
  });

  it('rejects sorting by userId', () => {
    expect(
      invoiceLineItemListQuerySchema.safeParse({ sortBy: { userId: 'asc' } })
        .success,
    ).toBe(false);
  });
});

describe('mapInvoiceLineItemToDTO', () => {
  it('maps the record to the DTO shape without userId', () => {
    const record = buildInvoiceLineItemRecord();

    expect(mapInvoiceLineItemToDTO(record)).toEqual({
      id: record.id,
      description: 'Consulting',
      quantity: 2.5,
      rate: 100.25,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  });

  it('omits userId', () => {
    expect(
      mapInvoiceLineItemToDTO(buildInvoiceLineItemRecord()),
    ).not.toHaveProperty('userId');
  });

  it('converts Decimal quantity and rate to numbers', () => {
    const dto = mapInvoiceLineItemToDTO(buildInvoiceLineItemRecord());

    expect(typeof dto.quantity).toBe('number');
    expect(typeof dto.rate).toBe('number');
  });
});
