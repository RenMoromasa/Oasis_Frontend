import { useOASIS } from '../context/OASISContext';
import type { Requirement } from '../data/portalData';
import { api, errorMessage } from '../lib/api';
import { portalQueries } from '../lib/queries';
import { invalidateQueries, queryClient, useMutation } from '../lib/query';

type PortalAnnouncementsData = Awaited<ReturnType<typeof api.getPortalAnnouncements>>;

/**
 * Optimistic portal writes. Each one:
 *  1. snapshots the cached value, 2. updates the cache immediately,
 *  3. sends the request, 4. rolls back + toasts on failure,
 *  5. invalidates the key so the server copy replaces the optimistic one.
 */

export function useSubmitRequirement() {
  const { pushToast, pushNotification } = useOASIS();
  const key = portalQueries.requirements.queryKey;

  return useMutation({
    mutationFn: ({ id, fileName }: { id: string; fileName: string }) => api.submitRequirement(id, fileName),
    onMutate: ({ id, fileName }) => {
      const previous = queryClient.getQueryData<Requirement[]>(key);
      const submittedOn = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
      queryClient.setQueryData<Requirement[]>(key, (list = []) =>
        list.map((r) => (r.id === id ? { ...r, status: 'Submitted', submittedOn, note: `${fileName} — awaiting Registrar verification` } : r)),
      );
      return { previous };
    },
    onSuccess: (updated) => {
      pushToast({ tone: 'success', title: 'Requirement submitted', message: `${updated.name} is now awaiting verification.` });
      pushNotification({ tone: 'info', title: `${updated.name} submitted`, message: 'The Registrar’s Office will verify your document.' });
    },
    onError: (error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
      pushToast({ tone: 'danger', title: 'Upload failed — nothing was submitted', message: errorMessage(error) });
    },
    onSettled: () => invalidateQueries(key),
  });
}

export function useMarkAnnouncementRead() {
  const { pushToast } = useOASIS();
  const key = portalQueries.announcements.queryKey;

  return useMutation({
    mutationFn: (id: string) => api.markAnnouncementRead(id),
    onMutate: (id) => {
      const previous = queryClient.getQueryData<PortalAnnouncementsData>(key);
      queryClient.setQueryData<PortalAnnouncementsData>(key, (old) => (old ? { ...old, unreadIds: old.unreadIds.filter((x) => x !== id) } : { items: [], unreadIds: [] }));
      return { previous };
    },
    onError: (error, _id, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
      pushToast({ tone: 'warning', title: 'Couldn’t mark as read', message: errorMessage(error) });
    },
  });
}
