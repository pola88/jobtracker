interface CursorPageQuery {
  cursor?: string | null;
  pageSize: number;
  sortBy?: object;
}

interface CursorPageArgs {
  take: number;
  skip: number;
  cursor?: { id: string };
}

interface CursorPage<TRow> {
  rows: TRow[];
  nextCursor?: string;
}

/**
 * Fetches one page with Prisma cursor pagination. It asks for one extra row
 * to know whether there is a next page without a separate count query.
 */
export const findCursorPage = async <TRow extends { id: string }>(
  { cursor, pageSize }: CursorPageQuery,
  findMany: (args: CursorPageArgs) => Promise<TRow[]>,
): Promise<CursorPage<TRow>> => {
  const rows = await findMany({
    take: pageSize + 1,
    cursor: cursor ? { id: cursor } : undefined,
    skip: cursor ? 1 : 0,
  });

  const hasMore = rows.length > pageSize;
  const pageRows = hasMore ? rows.slice(0, pageSize) : rows;

  return {
    rows: pageRows,
    nextCursor: hasMore ? pageRows[pageRows.length - 1]?.id : undefined,
  };
};

export const cursorPageCacheKey = (
  name: string,
  userId: string,
  { cursor, pageSize, sortBy }: CursorPageQuery,
) => [
  name,
  userId,
  cursor || 'empty',
  pageSize.toString(),
  JSON.stringify(sortBy),
];
