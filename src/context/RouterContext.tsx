import React, { createContext, useContext } from 'react';

export interface RouterNavigationOptions {
  contactService?: string;
}

interface RouterContextValue {
  navigateToPath: (to: string, options?: RouterNavigationOptions) => void;
}

const RouterContext = createContext<RouterContextValue>({
  navigateToPath: (to: string) => {
    if (typeof window !== 'undefined') {
      window.location.assign(to);
    }
  },
});

export const RouterProvider: React.FC<{
  navigateToPath: (to: string, options?: RouterNavigationOptions) => void;
  children: React.ReactNode;
}> = ({ navigateToPath, children }) => (
  <RouterContext.Provider value={{ navigateToPath }}>
    {children}
  </RouterContext.Provider>
);

export function useRouterNavigation(): RouterContextValue {
  return useContext(RouterContext);
}
