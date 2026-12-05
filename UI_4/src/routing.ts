import { useCallback, useEffect, useState } from 'react';

export type AppRoute =
  | '/'
  | '/signin'
  | '/signup'
  | '/learn'
  | '/learn/modules'
  | '/set-password'
  | `/learn/modules/${string}`
  | '/library'
  | '/playground'
  | `/workspace/${string}`;

function currentPath(): AppRoute {
  return (window.location.pathname || '/') as AppRoute;
}

export function useAppRouter() {
  const [path, setPath] = useState<AppRoute>(currentPath);

  useEffect(() => {
    const handlePopState = () => setPath(currentPath());

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const navigate = useCallback((nextPath: AppRoute) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }

    setPath(nextPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return { path, navigate };
}
