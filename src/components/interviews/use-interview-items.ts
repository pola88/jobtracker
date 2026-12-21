import { useEffect, useState } from 'react';

/**
 * Loads a list of one interview on mount, that the user can then change.
 * `items` is null until it arrives. Mount the component with
 * `key={interviewId}`, so that changing the interview never shows the list of
 * the previous one. `loadItems` must be referentially stable, like an imported
 * action.
 */
export const useInterviewItems = <T extends { id: string }>(
  loadItems: (interviewId: string) => Promise<T[]>,
  interviewId: string,
) => {
  const [items, setItems] = useState<T[] | null>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    loadItems(interviewId)
      .then(setItems)
      .catch((error) => {
        console.error(error);
        setHasError(true);
      });
  }, [loadItems, interviewId]);

  const addItem = (item: T) => setItems((prev) => [item, ...(prev ?? [])]);

  const updateItem = (item: T) =>
    setItems(
      (prev) =>
        prev &&
        prev.map((current) => (current.id === item.id ? item : current)),
    );

  const removeItem = (id: string) =>
    setItems((prev) => prev && prev.filter((item) => item.id !== id));

  return { items, hasError, addItem, updateItem, removeItem };
};
