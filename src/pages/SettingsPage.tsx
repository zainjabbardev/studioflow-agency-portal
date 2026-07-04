import { Building2, Mail, ShieldCheck, UserRound } from 'lucide-react';
import { PageHeading } from '../components/layout/PageHeading';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useAuth } from '../features/auth/useAuth';
import { useWorkspace } from '../features/workspace/useWorkspace';
import { getDisplayName, getInitials } from '../lib/user';

export function SettingsPage() {
  const { user } = useAuth();
  const { activeOrganization, profile } = useWorkspace();

  const displayName = getDisplayName(
    profile?.full_name || user?.user_metadata.full_name,
    user?.email,
  );

  const workspaceName = activeOrganization?.name ?? 'StudioFlow workspace';
  const workspaceSlug = activeOrganization?.slug ?? 'workspace';

  return (
    <section className="space-y-8">
      <PageHeading
        title="Settings"
        description="Review the account and workspace information currently secured by Supabase Authentication and Row Level Security."
      />

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 sm:p-7">
          <div className="flex items-center gap-3">
            <div className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-600">
              <UserRound className="size-5" />
            </div>

            <div>
              <h3 className="font-semibold text-slate-900">Your account</h3>
              <p className="mt-1 text-sm text-slate-600">
                Identity returned by Supabase Authentication.
              </p>
            </div>
          </div>

          <div className="mt-7 flex items-center gap-4 rounded-2xl bg-slate-50 p-4">
            <div className="grid size-12 shrink-0 place-items-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
              {getInitials(displayName)}
            </div>

            <div className="min-w-0">
              <p className="truncate font-semibold text-slate-900">
                {displayName}
              </p>

              <p className="mt-1 flex items-center gap-2 truncate text-sm text-slate-600">
                <Mail className="size-4 shrink-0" />
                {user?.email}
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 sm:p-7">
          <div className="flex items-center gap-3">
            <div className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-600">
              <Building2 className="size-5" />
            </div>

            <div>
              <h3 className="font-semibold text-slate-900">Workspace</h3>
              <p className="mt-1 text-sm text-slate-600">
                Organization record protected by your workspace policies.
              </p>
            </div>
          </div>

          <div className="mt-7 rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
              Workspace name
            </p>

            <p className="mt-2 font-semibold text-slate-900">
              {workspaceName}
            </p>

            <p className="mt-2 text-sm text-slate-600">
              studioflow.app/{workspaceSlug}
            </p>
          </div>
        </section>
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="font-semibold text-slate-900">Access summary</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Workspace security is enforced in the database, not only by hidden
              buttons in the React interface.
            </p>
          </div>

          <StatusBadge tone="success">Workspace owner</StatusBadge>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <article className="rounded-2xl bg-slate-50 p-4">
            <ShieldCheck className="size-5 text-brand-600" />
            <p className="mt-4 text-sm font-semibold text-slate-900">
              Authenticated session
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Login and password recovery are handled by Supabase Auth.
            </p>
          </article>

          <article className="rounded-2xl bg-slate-50 p-4">
            <Building2 className="size-5 text-brand-600" />
            <p className="mt-4 text-sm font-semibold text-slate-900">
              Isolated workspace
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Client, project, task, and deliverable records are scoped to this organization.
            </p>
          </article>

          <article className="rounded-2xl bg-slate-50 p-4">
            <UserRound className="size-5 text-brand-600" />
            <p className="mt-4 text-sm font-semibold text-slate-900">
              Owner access
            </p>
            <p className="mt-1 text-sm text-slate-600">
              You created the first organization membership and can operate the current workspace.
            </p>
          </article>
        </div>
      </section>
    </section>
  );
}
