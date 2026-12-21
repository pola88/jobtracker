import { useEffect, useState } from 'react';

type LoadData<T> = (interviewId: string) => Promise<T>;

/**
 * Loads data of one interview on mount. `data` is null until it arrives.
 * Mount the component with `key={interviewId}`, so that changing the interview
 * never shows the data of the previous one. `loadData` must be referentially
 * stable, like an imported action.
 */
export const useInterviewData = <T>(
  loadData: LoadData<T>,
  interviewId: string,
) => {
  const [data, setData] = useState<T | null>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    loadData(interviewId)
      .then(setData)
      .catch((error) => {
        console.error(error);
        setHasError(true);
      });
  }, [loadData, interviewId]);

  return { data, setData, hasError };
};

/** Same as `useInterviewData`, for a list that the user can add to or remove from. */
export const useInterviewItems = <T extends { id: string }>(
  loadItems: LoadData<T[]>,
  interviewId: string,
) => {
  const {
    data: items,
    setData: setItems,
    hasError,
  } = useInterviewData(loadItems, interviewId);

  const addItem = (item: T) => setItems((prev) => [item, ...(prev ?? [])]);

  const removeItem = (id: string) =>
    setItems((prev) => prev && prev.filter((item) => item.id !== id));

  return { items, hasError, addItem, removeItem };
};
