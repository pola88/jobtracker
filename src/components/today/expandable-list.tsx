import { ReactNode, useState } from 'react';

import { useTranslations } from 'next-intl';

const VISIBLE_ITEMS = 5;

type ExpandableListProps<T> = {
  items: T[];
  getKey: (item: T) => string;
  renderItem: (item: T) => ReactNode;
  emptyText: string;
};

/** Shows the first items, and the rest on demand. */
export const ExpandableList = <T,>({
  items,
  getKey,
  renderItem,
  emptyText,
}: ExpandableListProps<T>) => {
  const t = useTranslations('today');
  const [isExpanded, setIsExpanded] = useState(false);

  if (items.length === 0) {
    return <p className='p-5 text-sm text-muted-foreground'>{emptyText}</p>;
  }

  const visibleItems = isExpanded ? items : items.slice(0, VISIBLE_ITEMS);
  const hiddenCount = items.length - visibleItems.length;

  return (
    <>
      <ul className='divide-y'>
        {visibleItems.map((item) => (
          <li
            key={getKey(item)}
            className='flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4'
          >
            {renderItem(item)}
          </li>
        ))}
      </ul>
      {hiddenCount > 0 && (
        <button
          type='button'
          onClick={() => setIsExpanded(true)}
          className='w-full border-t py-3 text-sm font-semibold text-primary hover:bg-muted'
        >
          {t('show_more', { count: hiddenCount })}
        </button>
      )}
    </>
  );
};
