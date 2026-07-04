import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { dashboardRouteMeta } from '../../config/dashboard-navigation';
import { siteConfig } from '../../config/site';

const publicTitles: Record<string, string> = {
  '/': 'Agency Operations Platform',
  '/login': 'Sign in',
  '/signup': 'Create workspace',
  '/forgot-password': 'Password recovery',
  '/reset-password': 'Reset password',
  '/onboarding': 'Workspace setup',
};

export function DocumentTitle() {
  const location = useLocation();

  useEffect(() => {
    const routeTitle =
      publicTitles[location.pathname] ??
      dashboardRouteMeta[location.pathname]?.title ??
      'Workspace';

    document.title = `${routeTitle} | ${siteConfig.name}`;
  }, [location.pathname]);

  return null;
}
