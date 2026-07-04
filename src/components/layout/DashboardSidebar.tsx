import { useState } from 'react';
import { ChevronDown, Layers3, LogOut, Plus, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { siteConfig } from '../../config/site';
import { useAuth } from '../../features/auth/useAuth';
import { useWorkspace } from '../../features/workspace/useWorkspace';
import { getDisplayName, getInitials } from '../../lib/user';
import { Button } from '../ui/Button';
import { DashboardNav } from './DashboardNav';

type DashboardSidebarProps = {
  isMobileOpen: boolean;
  onCloseMobile: () => void;
};

type SidebarContentProps = {
  onNavigate?: () => void;
  showCloseButton?: boolean;
  onClose?: () => void;
};

function SidebarContent({
  onNavigate,
  showCloseButton = false,
  onClose,
}: SidebarContentProps) {
  const { user, signOut } = useAuth();
  const { activeOrganization } = useWorkspace();
  const navigate = useNavigate();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const displayName = getDisplayName(user?.user_metadata.full_name, user?.email);
  const initials = getInitials(displayName);
  const workspaceName = activeOrganization?.name ?? 'StudioFlow workspace';

  async function handleSignOut() {
    setIsSigningOut(true);

    const result = await signOut();

    setIsSigningOut(false);

    if (!result.error) {
      navigate('/login', { replace: true });
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-3 px-5 pb-5 pt-6">
        <Link
          to="/dashboard"
          onClick={onNavigate}
          className="inline-flex items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          <div className="grid size-10 place-items-center rounded-2xl bg-brand-600 text-white shadow-lg shadow-brand-600/25">
            <Layers3 className="size-5" />
          </div>

          <span className="text-lg font-semibold tracking-tight text-slate-950">
            {siteConfig.name}
          </span>
        </Link>

        {showCloseButton ? (
          <button
            type="button"
            onClick={onClose}
            className="grid size-9 place-items-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
            aria-label="Close navigation"
          >
            <X className="size-5" />
          </button>
        ) : null}
      </div>

      <div className="px-4">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
          <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-sm font-bold text-brand-700 shadow-sm shadow-slate-200/70">
            {getInitials(workspaceName)}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">
              {workspaceName}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Agency workspace
            </p>
          </div>

          <ChevronDown className="size-4 shrink-0 text-slate-400" />
        </div>
      </div>

      <div className="mt-5 px-4">
        <Link
          to="/projects?create=1"
          onClick={onNavigate}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 transition duration-200 hover:bg-brand-700 hover:shadow-brand-600/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          <Plus className="size-4" />
          New project
        </Link>
      </div>

      <div className="mt-6 flex-1 px-4">
        <DashboardNav onNavigate={onNavigate} />
      </div>

      <div className="border-t border-slate-200 p-4">
        <Link
          to="/settings"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-2xl p-2 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          <div className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-50 text-sm font-bold text-brand-700">
            {initials}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">
              {displayName}
            </p>
            <p className="truncate text-xs text-slate-500">{user?.email}</p>
          </div>
        </Link>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          fullWidth
          isLoading={isSigningOut}
          className="mt-2 justify-start"
          onClick={() => void handleSignOut()}
        >
          <LogOut className="size-4" />
          Sign out
        </Button>
      </div>
    </div>
  );
}

export function DashboardSidebar({
  isMobileOpen,
  onCloseMobile,
}: DashboardSidebarProps) {
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r border-slate-200 bg-white lg:block">
        <SidebarContent />
      </aside>

      {isMobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            onClick={onCloseMobile}
            className="absolute inset-0 bg-slate-950/35 animate-fade-in"
            aria-label="Close navigation overlay"
          />

          <aside className="relative h-full w-[min(20rem,calc(100vw-1.25rem))] bg-white shadow-2xl shadow-slate-950/20 animate-fade-up">
            <SidebarContent
              onNavigate={onCloseMobile}
              showCloseButton
              onClose={onCloseMobile}
            />
          </aside>
        </div>
      ) : null}
    </>
  );
}
