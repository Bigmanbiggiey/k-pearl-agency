/**
 * Build-time prerender entry (not shipped to the browser). `scripts/prerender.mjs`
 * calls `render(path)` for each route in `PRERENDER_ROUTES` and writes the HTML
 * into `dist/`, so the header, hero / page header and static content paint
 * from HTML before any JavaScript runs. The browser then hydrates it
 * (`main.tsx`). Data-driven regions render their loading state here — React
 * Query does not fetch on the server — which is exactly what the browser's
 * first render produces, so hydration matches.
 */
import { QueryClient } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { prerenderToNodeStream } from 'react-dom/static';
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from 'react-router-dom';

import { AppShell } from '@/app/AppShell';
import { routes } from '@/app/router';

export { PRERENDER_ROUTES } from '@/app/prerenderRoutes';

async function streamToString(stream: NodeJS.ReadableStream): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

export async function render(path: string): Promise<string> {
  const handler = createStaticHandler(routes);
  const context = await handler.query(new Request(`http://localhost${path}`));
  if (context instanceof Response) {
    throw new Error(`Prerender of ${path} returned a redirect/response`);
  }
  const router = createStaticRouter(handler.dataRoutes, context);
  const queryClient = new QueryClient();

  // prerenderToNodeStream waits for every Suspense boundary (the lazy route
  // chunks) to resolve, so the output is the fully rendered page.
  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <AppShell queryClient={queryClient}>
        <StaticRouterProvider router={router} context={context} hydrate={false} />
      </AppShell>
    </StrictMode>,
  );
  return streamToString(prelude);
}
