import { useSyncExternalStore, type AnchorHTMLAttributes, type FocusEvent, type MouseEvent } from 'react';

/**
 * Minimal hash router — keeps the prototype dependency-free and lets it run
 * from any static host (including file previews) without server rewrites.
 */

const getPath = () => {
  const raw = window.location.hash.replace(/^#/, '');
  return raw === '' ? '/' : raw;
};

const subscribe = (callback: () => void) => {
  window.addEventListener('hashchange', callback);
  return () => window.removeEventListener('hashchange', callback);
};

/** Full route including any query string, e.g. "/announcements?open=an-01". */
export const useRoute = () => useSyncExternalStore(subscribe, getPath, () => '/');

/** Route split into path and query params. */
export const useLocation = () => {
  const route = useRoute();
  const [path, search = ''] = route.split('?');
  return { path: path || '/', query: new URLSearchParams(search) };
};

export const navigate = (to: string) => {
  if (getPath() === to) return;
  window.location.hash = to;
  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
};

/* Intent prefetching: hovering or focusing a link warms the target route (code + data). */
let prefetcher: ((path: string) => void) | null = null;
export const setRoutePrefetcher = (fn: (path: string) => void) => {
  prefetcher = fn;
};
export const prefetchRoute = (to: string) => prefetcher?.(to.split('?')[0] || '/');

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string;
}

export function Link({ to, onClick, onMouseEnter, onFocus, children, ...rest }: LinkProps) {
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    navigate(to);
  };
  const warm = () => prefetchRoute(to);
  return (
    <a
      href={`#${to}`}
      onClick={handleClick}
      onMouseEnter={(e: MouseEvent<HTMLAnchorElement>) => {
        onMouseEnter?.(e);
        warm();
      }}
      onFocus={(e: FocusEvent<HTMLAnchorElement>) => {
        onFocus?.(e);
        warm();
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
