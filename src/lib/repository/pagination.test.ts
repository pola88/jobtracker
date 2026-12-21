/** @jest-environment node */
import { cursorPageCacheKey, findCursorPage } from './pagination';

type FindMany = Parameters<typeof findCursorPage<{ id: string }>>[1];

const buildRows = (count: number) =>
  Array.from({ length: count }, (_, index) => ({ id: `row-${index + 1}` }));

/** Mimics how Prisma applies `cursor`, `skip` and `take` to ordered rows. */
const createFindMany = (rows: { id: string }[]) =>
  jest.fn<ReturnType<FindMany>, Parameters<FindMany>>(
    async ({ cursor, skip, take }) => {
      const cursorIndex = cursor
        ? rows.findIndex((row) => row.id === cursor.id)
        : 0;
      const start = cursorIndex + skip;
      return rows.slice(start, start + take);
    },
  );

describe('findCursorPage', () => {
  it.each([null, undefined, ''])(
    'starts from the first row when the cursor is %p',
    async (cursor) => {
      const page = await findCursorPage(
        { cursor, pageSize: 2 },
        createFindMany(buildRows(5)),
      );

      expect(page.rows).toEqual([{ id: 'row-1' }, { id: 'row-2' }]);
    },
  );

  it('starts after the cursor row', async () => {
    const page = await findCursorPage(
      { cursor: 'row-2', pageSize: 2 },
      createFindMany(buildRows(5)),
    );

    expect(page.rows).toEqual([{ id: 'row-3' }, { id: 'row-4' }]);
  });

  it('uses the last returned row as the next cursor when there are more rows', async () => {
    const page = await findCursorPage(
      { pageSize: 2 },
      createFindMany(buildRows(3)),
    );

    expect(page.nextCursor).toBe('row-2');
  });

  it.each([
    ['the rows exactly fill the page', 2],
    ['the page is not full', 1],
    ['there are no rows', 0],
  ])('returns every row and no next cursor when %s', async (_label, count) => {
    const rows = buildRows(count);

    await expect(
      findCursorPage({ pageSize: 2 }, createFindMany(rows)),
    ).resolves.toEqual({ rows, nextCursor: undefined });
  });

  it('visits every row exactly once when following the cursors', async () => {
    const rows = buildRows(7);
    const findMany = createFindMany(rows);
    const visited: { id: string }[] = [];
    let cursor: string | undefined;

    // Bounded so a cursor that never advances fails instead of hanging.
    for (let pageNumber = 0; pageNumber < rows.length; pageNumber++) {
      const page = await findCursorPage({ cursor, pageSize: 3 }, findMany);
      visited.push(...page.rows);
      cursor = page.nextCursor;
      if (!cursor) break;
    }

    expect(visited).toEqual(rows);
  });

  it('asks for a single extra row, in a single query', async () => {
    const findMany = createFindMany(buildRows(50));

    await findCursorPage({ pageSize: 10 }, findMany);

    expect(findMany).toHaveBeenCalledTimes(1);
    expect(findMany.mock.calls[0][0].take).toBe(11);
  });

  it('propagates query errors', async () => {
    const findMany = jest.fn().mockRejectedValue(new Error('db down'));

    await expect(findCursorPage({ pageSize: 2 }, findMany)).rejects.toThrow(
      'db down',
    );
  });
});

describe('cursorPageCacheKey', () => {
  const QUERY = {
    cursor: 'row-1',
    pageSize: 10,
    sortBy: { company: 'asc' },
  };
  const KEY = cursorPageCacheKey('list', 'user-1', QUERY);

  it('is stable for equal queries', () => {
    expect(
      cursorPageCacheKey('list', 'user-1', {
        ...QUERY,
        sortBy: { ...QUERY.sortBy },
      }),
    ).toEqual(KEY);
  });

  it.each([
    ['list name', cursorPageCacheKey('other-list', 'user-1', QUERY)],
    ['user', cursorPageCacheKey('list', 'user-2', QUERY)],
    [
      'cursor',
      cursorPageCacheKey('list', 'user-1', { ...QUERY, cursor: 'row-2' }),
    ],
    [
      'page size',
      cursorPageCacheKey('list', 'user-1', { ...QUERY, pageSize: 20 }),
    ],
    [
      'sort direction',
      cursorPageCacheKey('list', 'user-1', {
        ...QUERY,
        sortBy: { company: 'desc' },
      }),
    ],
    [
      'sort field',
      cursorPageCacheKey('list', 'user-1', {
        ...QUERY,
        sortBy: { date: 'asc' },
      }),
    ],
  ])('changes with the %s', (_label, otherKey) => {
    expect(otherKey).not.toEqual(KEY);
  });

  it('treats a null and a missing cursor as the same first page', () => {
    expect(
      cursorPageCacheKey('list', 'user-1', { cursor: null, pageSize: 10 }),
    ).toEqual(cursorPageCacheKey('list', 'user-1', { pageSize: 10 }));
  });
});
