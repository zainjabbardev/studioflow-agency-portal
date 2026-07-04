import { useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  CircleDashed,
  FileCheck2,
  FolderKanban,
  ListTodo,
  MessageSquareText,
  Plus,
  Sparkles,
  UsersRound,
} from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '../components/ui/Button';
import { ContentLoader } from '../components/ui/ContentLoader';
import { StatusAlert } from '../components/ui/StatusAlert';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useAuth } from '../features/auth/useAuth';
import { useCoreData } from '../features/core-data/useCoreData';
import { useWorkspace } from '../features/workspace/useWorkspace';
import { formatRelativeDate } from '../lib/date';
import { getDisplayName } from '../lib/user';
import {
  formatStatus,
  getDeliverableStatusTone,
  getProjectStatusTone,
  getTaskStatusTone,
} from '../lib/status';

export function DashboardPage() {
  const { user } = useAuth();
  const { activeOrganization } = useWorkspace();
  const {
    clients,
    projects,
    tasks,
    deliverables,
    isLoading,
    error,
    refreshData,
    seedPortfolioDemoData,
  } = useCoreData();

  const [demoNotice, setDemoNotice] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);
  const [isSeedingDemo, setIsSeedingDemo] = useState(false);

  const displayName = getDisplayName(user?.user_metadata.full_name, user?.email);
  const firstName = displayName.split(/\s+/)[0] ?? displayName;
  const workspaceName = activeOrganization?.name ?? 'your workspace';
  const hasWorkspaceRecords =
    clients.length + projects.length + tasks.length + deliverables.length > 0;

  async function handleSeedDemoData() {
    setDemoNotice(null);
    setIsSeedingDemo(true);

    const result = await seedPortfolioDemoData();

    setIsSeedingDemo(false);

    if (result.error) {
      setDemoNotice({
        variant: 'error',
        message: result.error,
      });
      return;
    }

    setDemoNotice({
      variant: 'success',
      message: result.message ?? 'Portfolio demo data is ready.',
    });
  }

  if (isLoading) {
    return <ContentLoader label="Loading your StudioFlow overview..." />;
  }

  if (error) {
    return (
      <StatusAlert variant="error">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span>{error}</span>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => void refreshData()}
          >
            Try again
          </Button>
        </div>
      </StatusAlert>
    );
  }

  const activeProjects = projects.filter(
    (project) => project.status === 'active',
  ).length;
  const pendingFeedback = deliverables.filter(
    (deliverable) =>
      deliverable.status === 'in_review' ||
      deliverable.status === 'changes_requested',
  ).length;
  const completedTasks = tasks.filter(
    (task) => task.status === 'completed',
  ).length;
  const taskProgress =
    tasks.length === 0 ? 0 : Math.round((completedTasks / tasks.length) * 100);

  const workspaceMetrics = [
    {
      label: 'Active projects',
      value: activeProjects,
      description: 'Projects currently in progress',
      icon: FolderKanban,
    },
    {
      label: 'Pending feedback',
      value: pendingFeedback,
      description: 'Deliverables waiting for client input',
      icon: MessageSquareText,
    },
    {
      label: 'Task completion',
      value: `${taskProgress}%`,
      description:
        tasks.length === 0
          ? 'Create tasks to track delivery progress'
          : `${completedTasks} of ${tasks.length} tasks complete`,
      icon: ListTodo,
    },
  ] as const;

  const recentItems = [
    ...projects.map((project) => ({
      id: `project-${project.id}`,
      title: project.name,
      type: 'Project',
      createdAt: project.created_at,
      status: project.status,
      icon: FolderKanban,
    })),
    ...tasks.map((task) => ({
      id: `task-${task.id}`,
      title: task.title,
      type: 'Task',
      createdAt: task.created_at,
      status: task.status,
      icon: ListTodo,
    })),
    ...deliverables.map((deliverable) => ({
      id: `deliverable-${deliverable.id}`,
      title: deliverable.title,
      type: 'Deliverable',
      createdAt: deliverable.created_at,
      status: deliverable.status,
      icon: FileCheck2,
    })),
  ]
    .sort(
      (firstItem, secondItem) =>
        new Date(secondItem.createdAt).getTime() -
        new Date(firstItem.createdAt).getTime(),
    )
    .slice(0, 5);

  return (
    <section className="space-y-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">
            Workspace overview
          </p>

          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
            Good to see you, {firstName}.
          </h2>

          <p className="mt-3 max-w-2xl leading-7 text-slate-600">
            {workspaceName} now has a living client-work workflow. Add projects,
            tasks, deliverables, and client records to make the dashboard useful.
          </p>
        </div>

        <Link
          to="/projects?create=1"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 transition duration-200 hover:bg-brand-700 hover:shadow-brand-600/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          <Plus className="size-4" />
          Create project
        </Link>
      </div>

      {demoNotice ? (
        <StatusAlert variant={demoNotice.variant}>{demoNotice.message}</StatusAlert>
      ) : null}

      {!hasWorkspaceRecords ? (
        <section className="overflow-hidden rounded-3xl border border-brand-100 bg-gradient-to-br from-brand-50 via-white to-emerald-50 p-5 shadow-sm shadow-brand-100/40 sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white px-3 py-1.5 text-xs font-semibold text-brand-700">
                <Sparkles className="size-3.5" />
                Portfolio demo mode
              </div>
              <h3 className="mt-4 text-xl font-semibold tracking-tight text-slate-950">
                Need a polished workspace view for your portfolio?
              </h3>
              <p className="mt-2 leading-7 text-slate-600">
                Load a safe sample workflow with realistic clients, projects, tasks, and deliverables. It only runs when this workspace has no existing records.
              </p>
            </div>

            <Button
              type="button"
              className="shrink-0"
              isLoading={isSeedingDemo}
              onClick={() => void handleSeedDemoData()}
            >
              <Sparkles className="size-4" />
              Load demo data
            </Button>
          </div>
        </section>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        {workspaceMetrics.map((metric) => {
          const Icon = metric.icon;

          return (
            <article
              key={metric.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 transition duration-200 hover:-translate-y-0.5 hover:border-brand-100 hover:shadow-lg hover:shadow-slate-200/60"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-600">
                  <Icon className="size-5" />
                </div>

                <span className="text-3xl font-semibold tracking-tight text-slate-950">
                  {metric.value}
                </span>
              </div>

              <h3 className="mt-5 font-semibold text-slate-900">
                {metric.label}
              </h3>

              <p className="mt-1.5 text-sm leading-6 text-slate-600">
                {metric.description}
              </p>
            </article>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <CircleDashed className="size-4 text-brand-600" />
                Recent workspace activity
              </div>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                The latest projects, tasks, and deliverables created in this workspace.
              </p>
            </div>

            <div className="grid size-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="size-5" />
            </div>
          </div>

          {recentItems.length === 0 ? (
            <div className="mt-7 rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-5 py-10 text-center">
              <FileCheck2 className="mx-auto size-8 text-slate-300" />

              <h3 className="mt-4 font-semibold text-slate-900">
                Your workspace is ready for its first project.
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                Start a project, then create tasks and deliverables to build a
                traceable client-work timeline.
              </p>

              <Link
                to="/projects?create=1"
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-600 transition hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
              >
                Create a project
                <ArrowRight className="size-4" />
              </Link>
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              {recentItems.map((item) => {
                const Icon = item.icon;
                const tone =
                  item.type === 'Project'
                    ? getProjectStatusTone(item.status as 'planning' | 'active' | 'on_hold' | 'completed')
                    : item.type === 'Task'
                      ? getTaskStatusTone(item.status as 'todo' | 'in_progress' | 'completed')
                      : getDeliverableStatusTone(
                          item.status as
                            | 'draft'
                            | 'in_review'
                            | 'changes_requested'
                            | 'approved',
                        );

                return (
                  <article
                    key={item.id}
                    className="flex items-center gap-3 rounded-2xl border border-slate-200 p-3 transition hover:border-brand-100 hover:bg-brand-50/30"
                  >
                    <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-slate-50 text-brand-600">
                      <Icon className="size-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {item.type} · {formatRelativeDate(item.createdAt)}
                      </p>
                    </div>

                    <StatusBadge tone={tone}>
                      {formatStatus(item.status)}
                    </StatusBadge>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <aside className="rounded-3xl bg-ink-950 p-5 text-white shadow-xl shadow-slate-300/60 sm:p-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-400/20 bg-brand-400/10 px-3 py-1.5 text-sm font-medium text-brand-100">
            <CheckCircle2 className="size-4 text-emerald-400" />
            Core workflow enabled
          </div>

          <h3 className="mt-5 text-2xl font-semibold tracking-tight">
            Build the agency operating system around real work.
          </h3>

          <div className="mt-6 space-y-4">
            <Link
              to="/clients?create=1"
              className="group flex gap-3 rounded-2xl border border-white/10 bg-white/5 p-3 transition hover:border-brand-300/40 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-500/20 text-brand-200">
                <UsersRound className="size-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white">01. Add a client</p>
                <p className="mt-1 text-xs leading-5 text-slate-300">
                  Keep the relationship tied to the work that follows.
                </p>
              </div>
              <ArrowRight className="size-4 shrink-0 text-brand-200 transition group-hover:translate-x-0.5" />
            </Link>

            <Link
              to="/projects?create=1"
              className="group flex gap-3 rounded-2xl border border-white/10 bg-white/5 p-3 transition hover:border-brand-300/40 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-500/20 text-brand-200">
                <FolderKanban className="size-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white">02. Create a project</p>
                <p className="mt-1 text-xs leading-5 text-slate-300">
                  Give it a client, priority, scope, and delivery date.
                </p>
              </div>
              <ArrowRight className="size-4 shrink-0 text-brand-200 transition group-hover:translate-x-0.5" />
            </Link>

            <Link
              to="/tasks?create=1"
              className="group flex gap-3 rounded-2xl border border-white/10 bg-white/5 p-3 transition hover:border-brand-300/40 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-500/20 text-brand-200">
                <CalendarClock className="size-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white">03. Track next steps</p>
                <p className="mt-1 text-xs leading-5 text-slate-300">
                  Use tasks and deliverables to keep work visible.
                </p>
              </div>
              <ArrowRight className="size-4 shrink-0 text-brand-200 transition group-hover:translate-x-0.5" />
            </Link>
          </div>
        </aside>
      </div>
    </section>
  );
}
