import { useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from 'react';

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

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string;
}

export function Link({ to, onClick, children, ...rest }: LinkProps) {
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    navigate(to);
  };
  return (
    <a href={`#${to}`} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
