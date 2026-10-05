import { use, useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';

/**
 * Minimal client-side query cache (TanStack Query–style API, no dependency).
 *
 * - Cached data is served instantly on revisits (stale-while-revalidate).
 * - In-flight requests are de-duplicated per key.
 * - Unobserved entries are garbage-collected after `gcTime`.
 * - No refetch on window focus unless a query opts in.
 * - `invalidateQueries` marks a key prefix stale and refetches what is on screen.
 */

export type QueryKey = readonly (string | number)[];

export interface QueryOptions<T> {
  queryKey: QueryKey;
  queryFn: () => Promise<T>;
  /** How long data counts as fresh (no background refetch). Default 3 minutes. */
  staleTime?: number;
  /** How long an unobserved entry stays in memory. Default 10 minutes. */
  gcTime?: number;
  /** Refetch stale data when the tab becomes visible again. Default false. */
  refetchOnWindowFocus?: boolean;
}

export const DEFAULT_STALE_TIME = 3 * 60_000;
export const DEFAULT_GC_TIME = 10 * 60_000;

/** Identity helper that keeps the data type attached to a query definition. */
export const queryOptions = <T>(options: QueryOptions<T>): QueryOptions<T> => options;

type Status = 'pending' | 'success' | 'error';

interface Entry {
  key: QueryKey;
  status: Status;
  data: unknown;
  error: Error | null;
  updatedAt: number;
  /** Bumped on every change so subscribers re-render. */
  version: number;
  promise: Promise<unknown> | null;
  observers: number;
  gcTime: number;
  gcTimer: number | undefined;
  listeners: Set<() => void>;
}

const hashKey = (key: QueryKey) => JSON.stringify(key);
const startsWith = (key: QueryKey, prefix: QueryKey) => prefix.every((part, i) => key[i] === part);
const toError = (e: unknown) => (e instanceof Error ? e : new Error(String(e)));

class QueryClient {
  private entries = new Map<string, Entry>();

  private ensure(key: QueryKey, gcTime = DEFAULT_GC_TIME): Entry {
    const hash = hashKey(key);
    let entry = this.entries.get(hash);
    if (!entry) {
      entry = { key, status: 'pending', data: undefined, error: null, updatedAt: 0, version: 0, promise: null, observers: 0, gcTime, gcTimer: undefined, listeners: new Set() };
      this.entries.set(hash, entry);
    }
    return entry;
  }

  private notify(entry: Entry) {
    entry.version += 1;
    entry.listeners.forEach((l) => l());
  }

  private scheduleGc(entry: Entry) {
    window.clearTimeout(entry.gcTimer);
    entry.gcTimer = window.setTimeout(() => {
      if (entry.observers === 0 && !entry.promise) this.entries.delete(hashKey(entry.key));
    }, entry.gcTime);
  }

  peek(key: QueryKey) {
    return this.entries.get(hashKey(key));
  }

  getVersion(key: QueryKey) {
    return this.entries.get(hashKey(key))?.version ?? -1;
  }

  getQueryData<T>(key: QueryKey): T | undefined {
    return this.peek(key)?.data as T | undefined;
  }

  /** Writes data straight into the cache (optimistic updates, rollbacks, mutation results). */
  setQueryData<T>(key: QueryKey, updater: T | ((old: T | undefined) => T)) {
    const entry = this.ensure(key);
    const next = typeof updater === 'function' ? (updater as (old: T | undefined) => T)(entry.data as T | undefined) : updater;
    entry.data = next;
    entry.status = 'success';
    entry.error = null;
    entry.updatedAt = Date.now();
    this.notify(entry);
    if (entry.observers === 0) this.scheduleGc(entry);
  }

  isStale(key: QueryKey, staleTime = DEFAULT_STALE_TIME) {
    const entry = this.peek(key);
    return !entry || entry.status !== 'success' || Date.now() - entry.updatedAt > staleTime;
  }

  isFetching(key: QueryKey) {
    return Boolean(this.peek(key)?.promise);
  }

  /** Fetches (or joins the in-flight request for) a key. Existing data stays visible while it runs. */
  fetchQuery<T>({ queryKey, queryFn, gcTime }: QueryOptions<T>): Promise<T> {
    const entry = this.ensure(queryKey, gcTime);
    if (entry.promise) return entry.promise as Promise<T>;

    const startedAt = Date.now();
    const promise = queryFn().then(
      (data) => {
        // A local write (optimistic update) landed while this request was in flight:
        // its data is newer than this response, so keep it and leave the entry stale.
        if (entry.status === 'success' && entry.updatedAt > startedAt) {
          entry.updatedAt = 0;
          return entry.data as T;
        }
        entry.data = data;
        entry.status = 'success';
        entry.error = null;
        entry.updatedAt = Date.now();
        return data;
      },
      (e: unknown) => {
        const error = toError(e);
        // Keep previously cached data on a failed background refetch.
        if (entry.status !== 'success') {
          entry.status = 'error';
          entry.error = error;
        }
        throw error;
      },
    );
    entry.promise = promise;
    const settle = () => {
      if (entry.promise === promise) entry.promise = null;
      this.notify(entry);
      if (entry.observers === 0) this.scheduleGc(entry);
    };
    promise.then(settle, settle);
    this.notify(entry);
    return promise;
  }

  /** Warms the cache (route loaders, link hover). Never throws. */
  prefetchQuery<T>(options: QueryOptions<T>) {
    if (!this.isStale(options.queryKey, options.staleTime) || this.isFetching(options.queryKey)) return;
    this.fetchQuery(options).catch(() => undefined);
  }

  /** Marks every key under `prefix` stale; keys currently on screen refetch in the background. */
  invalidateQueries(prefix: QueryKey, refetch?: (key: QueryKey) => QueryOptions<unknown> | undefined) {
    this.entries.forEach((entry) => {
      if (!startsWith(entry.key, prefix)) return;
      entry.updatedAt = 0;
      const options = refetch?.(entry.key);
      if (options && entry.observers > 0) this.fetchQuery(options).catch(() => undefined);
      this.notify(entry);
    });
  }

  /** Clears failed entries so an error boundary retry starts a fresh request. */
  resetErrors() {
    this.entries.forEach((entry, hash) => {
      if (entry.status === 'error' && !entry.promise) this.entries.delete(hash);
    });
  }

  subscribe(key: QueryKey, listener: () => void) {
    const entry = this.ensure(key);
    entry.observers += 1;
    entry.listeners.add(listener);
    window.clearTimeout(entry.gcTimer);
    return () => {
      entry.observers -= 1;
      entry.listeners.delete(listener);
      if (entry.observers === 0) this.scheduleGc(entry);
    };
  }
}

export const queryClient = new QueryClient();

/* ───────── query registry (lets invalidation refetch the right function) ───────── */

const registry = new Map<string, QueryOptions<unknown>>();
const remember = <T>(options: QueryOptions<T>) => registry.set(hashKey(options.queryKey), options as QueryOptions<unknown>);

/** Invalidates a key prefix and refetches the matching queries that are mounted. */
export const invalidateQueries = (prefix: QueryKey) => queryClient.invalidateQueries(prefix, (key) => registry.get(hashKey(key)));

export const prefetchQuery = <T>(options: QueryOptions<T>) => {
  remember(options);
  queryClient.prefetchQuery(options);
};

/* ───────── hooks ───────── */

function useEntrySubscription(options: QueryOptions<unknown>) {
  const { queryKey } = options;
  const hash = hashKey(queryKey);
  const subscribe = useCallback((cb: () => void) => queryClient.subscribe(queryKey, cb), [hash]); // eslint-disable-line react-hooks/exhaustive-deps
  useSyncExternalStore(subscribe, () => queryClient.getVersion(queryKey), () => -1);

  // Background revalidation for stale data, plus opt-in refetch on focus.
  const optionsRef = useRef(options);
  optionsRef.current = options;
  useEffect(() => {
    const revalidate = () => {
      const o = optionsRef.current;
      if (queryClient.isStale(o.queryKey, o.staleTime) && !queryClient.isFetching(o.queryKey)) queryClient.fetchQuery(o).catch(() => undefined);
    };
    revalidate();
    if (!optionsRef.current.refetchOnWindowFocus) return;
    const onVisible = () => document.visibilityState === 'visible' && revalidate();
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [hash]);
}

/**
 * Suspense query: returns data or suspends until it arrives (the nearest <Suspense>
 * shows its skeleton). Cached data returns synchronously, so revisits never suspend.
 */
export function useSuspenseQuery<T>(options: QueryOptions<T>): T {
  remember(options);
  useEntrySubscription(options as QueryOptions<unknown>);
  const entry = queryClient.peek(options.queryKey);
  // `use()` must run on every render (React tracks it like a hook), so cached data and
  // cached errors go through already-settled thenables, which `use()` reads synchronously.
  if (entry?.status === 'success') return use(fulfilled(entry.data as T));
  if (entry?.status === 'error' && !entry.promise && entry.error) return use(rejected<T>(entry.error));
  return use(queryClient.fetchQuery(options));
}

function rejected<T>(error: Error): PromiseLike<T> {
  const promise = Promise.reject(error);
  promise.catch(() => undefined); // handled by the error boundary, not an unhandled rejection
  return Object.assign(promise, { status: 'rejected' as const, reason: error });
}

/** A promise React's `use()` reads synchronously (it checks `status`/`value`). One per data object. */
const fulfilledCache = new WeakMap<object, PromiseLike<unknown>>();
function fulfilled<T>(data: T): PromiseLike<T> {
  const make = () => Object.assign(Promise.resolve(data), { status: 'fulfilled' as const, value: data });
  if (typeof data !== 'object' || data === null) return make();
  let thenable = fulfilledCache.get(data);
  if (!thenable) fulfilledCache.set(data, (thenable = make()));
  return thenable as PromiseLike<T>;
}

export interface QueryResult<T> {
  data: T | undefined;
  error: Error | null;
  isPending: boolean;
  isFetching: boolean;
  refetch: () => void;
}

/** Non-suspending query for sections that render their own inline skeleton. */
export function useQuery<T>(options: QueryOptions<T>): QueryResult<T> {
  remember(options);
  useEntrySubscription(options as QueryOptions<unknown>);
  const entry = queryClient.peek(options.queryKey);
  const optionsRef = useRef(options);
  optionsRef.current = options;
  const refetch = useCallback(() => {
    queryClient.fetchQuery(optionsRef.current).catch(() => undefined);
  }, []);
  return {
    data: entry?.status === 'success' ? (entry.data as T) : undefined,
    error: entry?.error ?? null,
    isPending: entry?.status !== 'success',
    isFetching: Boolean(entry?.promise),
    refetch,
  };
}

/* ───────── mutations ───────── */

export interface MutationOptions<TVars, TData, TContext> {
  mutationFn: (vars: TVars) => Promise<TData>;
  /** Runs before the request: apply the optimistic update and return a rollback snapshot. */
  onMutate?: (vars: TVars) => TContext;
  onSuccess?: (data: TData, vars: TVars, context: TContext | undefined) => void;
  /** Runs when the request fails: restore the snapshot returned by `onMutate`. */
  onError?: (error: Error, vars: TVars, context: TContext | undefined) => void;
  onSettled?: (vars: TVars, context: TContext | undefined) => void;
}

export interface MutationResult<TVars, TData> {
  mutate: (vars: TVars) => void;
  mutateAsync: (vars: TVars) => Promise<TData>;
  isPending: boolean;
  error: Error | null;
}

export function useMutation<TVars, TData, TContext = undefined>(options: MutationOptions<TVars, TData, TContext>): MutationResult<TVars, TData> {
  const optionsRef = useRef(options);
  optionsRef.current = options;
  const [pending, setPending] = useState(0);
  const [error, setError] = useState<Error | null>(null);

  const mutateAsync = useCallback(async (vars: TVars) => {
    const o = optionsRef.current;
    setPending((n) => n + 1);
    setError(null);
    let context: TContext | undefined;
    try {
      context = o.onMutate?.(vars);
      const data = await o.mutationFn(vars);
      o.onSuccess?.(data, vars, context);
      return data;
    } catch (e) {
      const err = toError(e);
      setError(err);
      o.onError?.(err, vars, context);
      throw err;
    } finally {
      o.onSettled?.(vars, context);
      setPending((n) => n - 1);
    }
  }, []);

  const mutate = useCallback((vars: TVars) => {
    mutateAsync(vars).catch(() => undefined);
  }, [mutateAsync]);

  return { mutate, mutateAsync, isPending: pending > 0, error };
}
