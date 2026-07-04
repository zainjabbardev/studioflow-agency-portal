import { Bell, Menu } from 'lucide-react';
import { Link, useLocation } from 'react-router';
import { dashboardRouteMeta } from '../../config/dashboard-navigation';
import { useAuth } from '../../features/auth/useAuth';
import { useWorkspace } from '../../features/workspace/useWorkspace';
import { getDisplayName, getInitials } from '../../lib/user';

type DashboardHeaderProps = {
  onOpenMobileSidebar: () => void;
};

export function DashboardHeader({
  onOpenMobileSidebar,
}: DashboardHeaderProps) {
  const { user } = useAuth();
  const { activeOrganization } = useWorkspace();
  const location = useLocation();

  const pageMeta = dashboardRouteMeta[location.pathname] ?? {
    title: 'StudioFlow',
    description: 'Your agency workspace.',
  };

  const displayName = getDisplayName(user?.user_metadata.full_name, user?.email);
  const initials = getInitials(displayName);
  const workspaceName = activeOrganization?.name ?? 'StudioFlow workspace';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-slate-50/90 backdrop-blur">
      <div className="flex min-h-18 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            className="grid size-10 shrink-0 place-items-center rounded-xl text-slate-600 transition hover:bg-white hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 lg:hidden"
            aria-label="Open navigation"
          >
            <Menu className="size-5" />
          </button>

          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-slate-500">
              {workspaceName}
            </p>
            <h1 className="truncate text-lg font-semibold tracking-tight text-slate-950">
              {pageMeta.title}
            </h1>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            className="relative grid size-10 place-items-center rounded-xl text-slate-500 transition hover:bg-white hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
            aria-label="Notifications are not available yet"
            title="Notifications will be added with the activity system."
          >
            <Bell className="size-5" />
            <span className="absolute right-2 top-2 size-1.5 rounded-full bg-brand-500" />
          </button>

          <Link
            to="/settings"
            className="flex items-center gap-2 rounded-xl p-1 transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 sm:gap-3 sm:p-2"
          >
            <div className="hidden text-right sm:block">
              <p className="max-w-40 truncate text-sm font-semibold text-slate-900">
                {displayName}
              </p>
              <p className="max-w-40 truncate text-xs text-slate-500">
                {user?.email}
              </p>
            </div>

            <div className="grid size-9 place-items-center rounded-full bg-brand-50 text-xs font-bold text-brand-700 sm:size-10">
              {initials}
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
}
