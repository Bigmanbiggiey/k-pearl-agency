import { createBrowserRouter, RouterProvider } from 'react-router-dom';

import { AppShell } from '@/app/AppShell';
import { queryClient } from '@/app/queryClient';
import { routes } from '@/app/router';

export const router = createBrowserRouter(routes);

export function App() {
  return (
    <AppShell queryClient={queryClient}>
      <RouterProvider router={router} />
    </AppShell>
  );
}
