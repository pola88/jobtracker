/** @jest-environment node */
import {
  DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE,
  createListQuerySchema,
} from './list-query';

const schema = createListQuerySchema(['name', 'createdAt'] as const);

describe('createListQuerySchema', () => {
  it('defaults pageSize to DEFAULT_PAGE_SIZE when omitted', () => {
    expect(schema.parse({})).toEqual({ pageSize: DEFAULT_PAGE_SIZE });
  });

  it('uses a custom default page size when provided', () => {
    const custom = createListQuerySchema(['name'] as const, 25);

    expect(custom.parse({}).pageSize).toBe(25);
  });

  it.each([1, 50, MAX_PAGE_SIZE])('accepts pageSize %i', (pageSize) => {
    expect(schema.parse({ pageSize }).pageSize).toBe(pageSize);
  });

  it.each([0, -1, MAX_PAGE_SIZE + 1, 1.5])(
    'rejects pageSize %p',
    (pageSize) => {
      expect(schema.safeParse({ pageSize }).success).toBe(false);
    },
  );

  it('does not coerce a numeric string pageSize', () => {
    expect(schema.safeParse({ pageSize: '10' }).success).toBe(false);
  });

  it.each([null, undefined, 'abc', 'x'.repeat(64)])(
    'accepts cursor %p',
    (cursor) => {
      expect(schema.safeParse({ cursor }).success).toBe(true);
    },
  );

  it.each(['', 'x'.repeat(65)])('rejects cursor of length %#', (cursor) => {
    expect(schema.safeParse({ cursor }).success).toBe(false);
  });

  it('accepts whitelisted sortBy fields with asc/desc', () => {
    expect(
      schema.parse({ sortBy: { name: 'asc', createdAt: 'desc' } }).sortBy,
    ).toEqual({ name: 'asc', createdAt: 'desc' });
  });

  it('accepts a partial sortBy with a single field', () => {
    expect(schema.parse({ sortBy: { name: 'desc' } }).sortBy).toEqual({
      name: 'desc',
    });
  });

  it('rejects sortBy on a field outside the whitelist', () => {
    expect(schema.safeParse({ sortBy: { password: 'asc' } }).success).toBe(
      false,
    );
  });

  it('rejects a sort direction other than asc/desc', () => {
    expect(schema.safeParse({ sortBy: { name: 'up' } }).success).toBe(false);
  });

  it('rejects a nested Prisma orderBy object as direction', () => {
    expect(
      schema.safeParse({ sortBy: { name: { sort: 'asc', nulls: 'last' } } })
        .success,
    ).toBe(false);
  });
});
