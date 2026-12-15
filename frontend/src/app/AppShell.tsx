import type { QueryClient } from '@tanstack/react-query';
import { QueryClientProvider } from '@tanstack/react-query';
import { Analytics } from '@vercel/analytics/react';
import type { ReactNode } from 'react';

import { RootErrorBoundary } from '@/components/RootErrorBoundary';
import { AuthProvider } from '@/features/auth';

interface Props {
  queryClient: QueryClient;
  /** The router: `RouterProvider` in the browser, `StaticRouterProvider` at build time. */
  children: ReactNode;
}

/**
 * Providers shared by the browser app (`App`) and the build-time prerender
 * (`entry-server.tsx`). Both must render the identical tree, or hydration of
 * the prerendered HTML would mismatch.
 */
export function AppShell({ queryClient, children }: Props) {
  return (
    <RootErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>{children}</AuthProvider>
        <Analytics />
      </QueryClientProvider>
    </RootErrorBoundary>
  );
}
