import { useOASIS } from '../context/OASISContext';
import { api, errorMessage, type StaffCollection, type StaffDB, type StaffItem } from '../lib/api';
import { queryClient, queryOptions, useSuspenseQuery } from '../lib/query';

export const staffQuery = <K extends StaffCollection>(k: K) =>
  queryOptions({ queryKey: ['staff', k], queryFn: () => api.listStaff(k), staleTime: 2 * 60_000 });

/** A staff-managed list (inquiries, announcements, …) from the cache. */
export const useStaffList = <K extends StaffCollection>(k: K): StaffDB[K] => useSuspenseQuery(staffQuery(k));

/**
 * Optimistic edits for a staff list: the cache changes immediately, the new list is
 * sent to the server, and on failure the previous list is restored with a toast.
 */
export function useStaffEdit<K extends StaffCollection>(k: K) {
  const { pushToast } = useOASIS();
  const key = staffQuery(k).queryKey;

  // ponytail: saves the whole list per edit; switch to per-item endpoints when the real API exists.
  const commit = (next: (list: StaffDB[K]) => StaffDB[K], success?: string) => {
    const previous = queryClient.getQueryData<StaffDB[K]>(key);
    if (!previous) return;
    const updated = next(previous);
    queryClient.setQueryData(key, updated);
    api.saveStaff(k, updated).then(
      () => success && pushToast({ tone: 'success', title: success }),
      (e: unknown) => {
        queryClient.setQueryData(key, previous);
        pushToast({ tone: 'danger', title: 'Change was not saved', message: errorMessage(e) });
      },
    );
  };

  type Item = StaffItem<K>;
  return {
    update: (id: string, patch: Partial<Item>, success?: string) =>
      commit((list) => list.map((x) => (x.id === id ? { ...x, ...patch } : x)) as StaffDB[K], success),
    add: (item: Item, success?: string) => commit((list) => [item, ...list] as StaffDB[K], success),
    remove: (id: string, success?: string) => commit((list) => list.filter((x) => x.id !== id) as StaffDB[K], success),
  };
}
