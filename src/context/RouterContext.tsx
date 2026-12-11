import React, { createContext, useContext } from 'react';

export interface RouterNavigationOptions {
  contactService?: string;
}

interface RouterContextValue {
  pathname: string;
  navigateToPath: (to: string, options?: RouterNavigationOptions) => void;
}

const RouterContext = createContext<RouterContextValue>({
  pathname: '/',
  navigateToPath: (to: string) => {
    if (typeof window !== 'undefined') {
      window.location.assign(to);
    }
  },
});

export const RouterProvider: React.FC<{
  pathname: string;
  navigateToPath: (to: string, options?: RouterNavigationOptions) => void;
  children: React.ReactNode;
}> = ({ pathname, navigateToPath, children }) => (
  <RouterContext.Provider value={{ pathname, navigateToPath }}>
    {children}
  </RouterContext.Provider>
);

export function useRouterNavigation(): RouterContextValue {
  return useContext(RouterContext);
}

export function useLocation(): { pathname: string } {
  const { pathname } = useContext(RouterContext);
  return { pathname };
}
