import { lazy, type ComponentType } from 'react';
import type { RouteObject } from 'react-router-dom';

import { PublicLayout } from '@/components/layout/PublicLayout';
import { StaffLayout } from '@/components/layout/StaffLayout';
import { RequireAdmin } from '@/features/auth';

/**
 * Route table. Public routes under `/`, staff routes under `/staff`
 * (docs/architecture.md §4). Pages are lazily loaded — the layouts provide the
 * <Suspense> boundary. This module only declares routes; the browser router is
 * created in `App.tsx` and the static one in `entry-server.tsx`, so it is safe
 * to import outside a browser.
 */

/**
 * Public pages use React Router's route-level `lazy`, not `React.lazy`. The
 * router loads the matched page module *before* it renders, so `main.tsx` can
 * wait for that and hydrate the prerendered HTML in one synchronous pass. With
 * `React.lazy` the page suspended mid-hydration, and any update arriving
 * first (e.g. the auth session) made React discard the prerendered page and
 * re-render it — duplicate <title>s and a layout shift.
 */
function page(load: () => Promise<{ default: ComponentType }>) {
  return async (): Promise<Pick<RouteObject, 'Component'>> => ({
    Component: (await load()).default,
  });
}

const StaffLoginPage = lazy(() => import('@/pages/admin/StaffLoginPage'));
const StaffForgotPage = lazy(() => import('@/pages/admin/StaffForgotPage'));
const StaffResetPage = lazy(() => import('@/pages/admin/StaffResetPage'));
const StaffDashboardPage = lazy(() => import('@/pages/admin/StaffDashboardPage'));
const StaffPropertiesPage = lazy(() => import('@/pages/admin/StaffPropertiesPage'));
const StaffPropertyEditorPage = lazy(() => import('@/pages/admin/StaffPropertyEditorPage'));
const StaffSubmissionsPage = lazy(() => import('@/pages/admin/StaffSubmissionsPage'));
const StaffEnquiriesPage = lazy(() => import('@/pages/admin/StaffEnquiriesPage'));
const StaffViewingsPage = lazy(() => import('@/pages/admin/StaffViewingsPage'));
const StaffSettingsPage = lazy(() => import('@/pages/admin/StaffSettingsPage'));
const StaffTeamPage = lazy(() => import('@/pages/admin/StaffTeamPage'));

export const routes: RouteObject[] = [
  {
    element: <PublicLayout />,
    children: [
      { index: true, lazy: page(() => import('@/pages/public/HomePage')) },
      { path: 'properties', lazy: page(() => import('@/pages/public/PropertiesPage')) },
      {
        path: 'properties/:slug',
        lazy: page(() => import('@/pages/public/PropertyDetailPage')),
      },
      { path: 'services', lazy: page(() => import('@/pages/public/ServicesPage')) },
      { path: 'about', lazy: page(() => import('@/pages/public/AboutPage')) },
      { path: 'contact', lazy: page(() => import('@/pages/public/ContactPage')) },
      { path: 'areas', lazy: page(() => import('@/pages/public/AreasPage')) },
      {
        path: 'list-your-property',
        lazy: page(() => import('@/pages/public/ListYourPropertyPage')),
      },
      { path: 'privacy', lazy: page(() => import('@/pages/public/PrivacyPage')) },
      { path: 'terms', lazy: page(() => import('@/pages/public/TermsPage')) },
      { path: '*', lazy: page(() => import('@/pages/public/NotFoundPage')) },
    ],
  },

  // Staff auth — no layout, no guard
  { path: 'staff/login', element: <StaffLoginPage /> },
  { path: 'staff/forgot', element: <StaffForgotPage /> },
  { path: 'staff/reset', element: <StaffResetPage /> },

  // Staff app — StaffLayout wraps RequireStaff
  {
    path: 'staff',
    element: <StaffLayout />,
    children: [
      { index: true, element: <StaffDashboardPage /> },
      { path: 'properties', element: <StaffPropertiesPage /> },
      { path: 'properties/new', element: <StaffPropertyEditorPage /> },
      { path: 'properties/:id', element: <StaffPropertyEditorPage /> },
      { path: 'submissions', element: <StaffSubmissionsPage /> },
      { path: 'enquiries', element: <StaffEnquiriesPage /> },
      { path: 'viewings', element: <StaffViewingsPage /> },
      {
        path: 'settings',
        element: (
          <RequireAdmin>
            <StaffSettingsPage />
          </RequireAdmin>
        ),
      },
      {
        path: 'team',
        element: (
          <RequireAdmin>
            <StaffTeamPage />
          </RequireAdmin>
        ),
      },
    ],
  },
];
