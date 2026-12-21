/** @jest-environment node */
import { invoiceSchema } from './invoice';

const buildLineItem = (index = 0) => ({
  id: `item-${index}`,
  description: 'Consulting',
  quantity: 1,
  rate: 100,
});

const buildInvoice = (overrides: Record<string, unknown> = {}) => ({
  invoiceNumber: 'INV-001',
  invoiceDate: '2024-01-01',
  dueDate: '2024-01-31',
  fromName: 'Ada',
  fromEmail: 'ada@example.com',
  fromAddress: '123 Main St',
  fromCity: 'Austin',
  fromCountry: 'US',
  toName: 'Acme',
  toEmail: 'billing@acme.com',
  toAddress: '1 Acme Way',
  lineItems: [buildLineItem()],
  ...overrides,
});

describe('invoiceSchema', () => {
  it('accepts a valid invoice', () => {
    expect(invoiceSchema.safeParse(buildInvoice()).success).toBe(true);
  });

  it.each([
    'invoiceNumber',
    'dueDate',
    'fromName',
    'fromAddress',
    'fromCity',
    'fromCountry',
    'toName',
    'toAddress',
  ])('rejects an empty %s', (field) => {
    const result = invoiceSchema.safeParse(buildInvoice({ [field]: '' }));

    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual([field]);
  });

  it.each(['fromEmail', 'toEmail'])('rejects an invalid %s', (field) => {
    expect(
      invoiceSchema.safeParse(buildInvoice({ [field]: 'nope' })).success,
    ).toBe(false);
  });

  it('accepts an empty list of line items', () => {
    expect(
      invoiceSchema.safeParse(buildInvoice({ lineItems: [] })).success,
    ).toBe(true);
  });

  it('accepts up to 200 line items', () => {
    const lineItems = Array.from({ length: 200 }, (_, i) => buildLineItem(i));

    expect(invoiceSchema.safeParse(buildInvoice({ lineItems })).success).toBe(
      true,
    );
  });

  it('rejects more than 200 line items', () => {
    const lineItems = Array.from({ length: 201 }, (_, i) => buildLineItem(i));

    expect(invoiceSchema.safeParse(buildInvoice({ lineItems })).success).toBe(
      false,
    );
  });

  it('rejects an invalid line item', () => {
    expect(
      invoiceSchema.safeParse(
        buildInvoice({ lineItems: [{ ...buildLineItem(), rate: 0 }] }),
      ).success,
    ).toBe(false);
  });

  it('does not require line item timestamps', () => {
    const result = invoiceSchema.parse(buildInvoice());

    expect(result.lineItems[0]).toEqual(buildLineItem());
  });

  it('defaults invoiceDate to a YYYY-MM-DD string when omitted', () => {
    const { invoiceDate: _omit, ...rest } = buildInvoice();

    expect(invoiceSchema.parse(rest).invoiceDate).toMatch(
      /^\d{4}-\d{2}-\d{2}$/,
    );
  });

  describe('invoiceDate default over time', () => {
    afterEach(() => {
      jest.useRealTimers();
    });

    it('uses the current date at parse time, not at import time', () => {
      jest.useFakeTimers().setSystemTime(new Date('2030-06-15T12:00:00.000Z'));
      const { invoiceDate: _omit, ...rest } = buildInvoice();

      expect(invoiceSchema.parse(rest).invoiceDate).toBe('2030-06-15');
    });
  });
});
