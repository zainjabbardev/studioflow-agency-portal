import type { FormEvent } from 'react';
import { useMemo, useState } from 'react';
import {
  CalendarDays,
  CircleDotDashed,
  FileCheck2,
  FolderKanban,
  ListTodo,
  Plus,
  Trash2,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { PageHeading } from '../components/layout/PageHeading';
import { Button } from '../components/ui/Button';
import { ConfirmDeleteDialog } from '../components/ui/ConfirmDeleteDialog';
import { ContentLoader } from '../components/ui/ContentLoader';
import { EmptyState } from '../components/ui/EmptyState';
import { SelectInput } from '../components/ui/SelectInput';
import { StatusAlert } from '../components/ui/StatusAlert';
import { StatusBadge } from '../components/ui/StatusBadge';
import { TextareaInput } from '../components/ui/TextareaInput';
import { TextInput } from '../components/ui/TextInput';
import { useCoreData } from '../features/core-data/useCoreData';
import { formatShortDate } from '../lib/date';
import {
  formatStatus,
  getPriorityTone,
  getProjectStatusTone,
} from '../lib/status';
import type { ProjectPriority, ProjectStatus } from '../types/studioflow';

type ProjectFormErrors = {
  name?: string;
};

export function ProjectsPage() {
  const [searchParams] = useSearchParams();
  const {
    clients,
    projects,
    tasks,
    deliverables,
    isLoading,
    error,
    refreshData,
    createProject,
    deleteProject,
    updateProjectStatus,
  } = useCoreData();

  const [isCreateOpen, setIsCreateOpen] = useState(
    () => searchParams.get('create') === '1',
  );
  const [name, setName] = useState('');
  const [clientId, setClientId] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<ProjectPriority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [errors, setErrors] = useState<ProjectFormErrors>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updatingProjectId, setUpdatingProjectId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    name: string;
    taskCount: number;
    deliverableCount: number;
  } | null>(null);
  const [deletingProjectId, setDeletingProjectId] = useState<string | null>(null);

  const clientNameById = useMemo(
    () => new Map(clients.map((client) => [client.id, client.name])),
    [clients],
  );

  function resetForm() {
    setName('');
    setClientId('');
    setDescription('');
    setPriority('medium');
    setDueDate('');
    setErrors({});
    setNotice(null);
  }

  function closeForm() {
    setIsCreateOpen(false);
    resetForm();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (name.trim().length < 2) {
      setErrors({ name: 'Enter a project name with at least 2 characters.' });
      return;
    }

    setErrors({});
    setNotice(null);
    setIsSubmitting(true);

    const result = await createProject({
      name,
      clientId,
      description,
      priority,
      dueDate,
    });

    setIsSubmitting(false);

    if (result.error) {
      setNotice(result.error);
      return;
    }

    closeForm();
  }

  async function handleStatusChange(
    projectId: string,
    nextStatus: ProjectStatus,
  ) {
    setUpdatingProjectId(projectId);
    setNotice(null);

    const result = await updateProjectStatus(projectId, nextStatus);

    setUpdatingProjectId(null);

    if (result.error) {
      setNotice(result.error);
    }
  }

  async function handleDeleteProject() {
    if (!deleteTarget) {
      return;
    }

    setDeletingProjectId(deleteTarget.id);
    setNotice(null);

    const result = await deleteProject(deleteTarget.id);

    setDeletingProjectId(null);

    if (result.error) {
      setNotice(result.error);
      return;
    }

    setDeleteTarget(null);
  }

  if (isLoading) {
    return <ContentLoader label="Loading projects..." />;
  }

  if (error) {
    return (
      <StatusAlert variant="error">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span>{error}</span>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => void refreshData()}
          >
            Try again
          </Button>
        </div>
      </StatusAlert>
    );
  }

  return (
    <section className="space-y-8">
      <PageHeading
        title="Projects"
        description="Create a clear home for each client engagement, with scope, priority, delivery date, and work status."
        action={
          <Button type="button" onClick={() => setIsCreateOpen(true)}>
            <Plus className="size-4" />
            New project
          </Button>
        }
      />

      {notice ? <StatusAlert variant="error">{notice}</StatusAlert> : null}

      {isCreateOpen ? (
        <section className="rounded-3xl border border-brand-100 bg-white p-5 shadow-xl shadow-brand-100/30 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">
                Project setup
              </p>
              <h3 className="mt-2 text-xl font-semibold tracking-tight text-slate-950">
                Create a project
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Define the work before you add tasks, delivery reviews, and client updates.
              </p>
            </div>

            <Button type="button" variant="ghost" size="sm" onClick={closeForm}>
              Cancel
            </Button>
          </div>

          <form className="mt-7 grid gap-5 md:grid-cols-2" onSubmit={handleSubmit} noValidate>
            <TextInput
              id="project-name"
              label="Project name"
              placeholder="Brand website redesign"
              icon={FolderKanban}
              value={name}
              error={errors.name}
              onChange={(event) => {
                setName(event.target.value);
                setErrors({});
              }}
            />

            <SelectInput
              id="project-client"
              label="Client"
              value={clientId}
              hint={
                clients.length === 0
                  ? 'No clients yet. You can create an internal project or add a client first.'
                  : 'Optional for internal work. Select a client for client-facing work.'
              }
              onChange={(event) => setClientId(event.target.value)}
            >
              <option value="">No client selected</option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.name}
                </option>
              ))}
            </SelectInput>

            <SelectInput
              id="project-priority"
              label="Priority"
              value={priority}
              onChange={(event) =>
                setPriority(event.target.value as ProjectPriority)
              }
            >
              <option value="low">Low priority</option>
              <option value="medium">Medium priority</option>
              <option value="high">High priority</option>
            </SelectInput>

            <TextInput
              id="project-due-date"
              label="Target delivery date"
              type="date"
              icon={CalendarDays}
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
            />

            <div className="md:col-span-2">
              <TextareaInput
                id="project-description"
                label="Project scope"
                placeholder="Describe the client objective, key deliverables, and success criteria..."
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 md:col-span-2">
              <Button type="submit" isLoading={isSubmitting}>
                Create project
              </Button>

              {clients.length === 0 ? (
                <Link
                  to="/clients?create=1"
                  className="text-sm font-semibold text-brand-600 transition hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
                >
                  Add a client first
                </Link>
              ) : null}
            </div>
          </form>
        </section>
      ) : null}

      {projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects created yet"
          description="Create the first client project, then use tasks and deliverables to make progress visible."
          actionLabel="Create first project"
          onAction={() => setIsCreateOpen(true)}
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {projects.map((project) => {
            const projectTaskCount = tasks.filter(
              (task) => task.project_id === project.id,
            ).length;
            const projectDeliverableCount = deliverables.filter(
              (deliverable) => deliverable.project_id === project.id,
            ).length;

            return (
              <article
                key={project.id}
                className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 transition duration-200 hover:-translate-y-0.5 hover:border-brand-100 hover:shadow-lg hover:shadow-slate-200/60 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                      <FolderKanban className="size-5" />
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate text-lg font-semibold tracking-tight text-slate-950">
                        {project.name}
                      </h3>
                      <p className="mt-1 truncate text-sm text-slate-500">
                        {project.client_id
                          ? clientNameById.get(project.client_id) ?? 'Client unavailable'
                          : 'Internal project'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap justify-end gap-2">
                    <StatusBadge tone={getProjectStatusTone(project.status)}>
                      {formatStatus(project.status)}
                    </StatusBadge>
                    <StatusBadge tone={getPriorityTone(project.priority)}>
                      {formatStatus(project.priority)}
                    </StatusBadge>
                  </div>
                </div>

                <p className="mt-5 min-h-12 text-sm leading-6 text-slate-600">
                  {project.description || 'No project scope added yet.'}
                </p>

                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl bg-slate-50 p-3">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Due date
                    </p>
                    <p className="mt-2 text-sm font-semibold text-slate-900">
                      {formatShortDate(project.due_date)}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-3">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Tasks
                    </p>
                    <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-900">
                      <ListTodo className="size-4 text-brand-600" />
                      {projectTaskCount}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-3">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Deliverables
                    </p>
                    <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-900">
                      <FileCheck2 className="size-4 text-brand-600" />
                      {projectDeliverableCount}
                    </p>
                  </div>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-5">
                  <label className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                    Project status
                    <select
                      value={project.status}
                      disabled={updatingProjectId === project.id}
                      onChange={(event) =>
                        void handleStatusChange(
                          project.id,
                          event.target.value as ProjectStatus,
                        )
                      }
                      className="mt-2 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <option value="planning">Planning</option>
                      <option value="active">Active</option>
                      <option value="on_hold">On hold</option>
                      <option value="completed">Completed</option>
                    </select>
                  </label>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="mt-3 text-red-600 hover:bg-red-50 hover:text-red-700"
                    onClick={() =>
                      setDeleteTarget({
                        id: project.id,
                        name: project.name,
                        taskCount: projectTaskCount,
                        deliverableCount: projectDeliverableCount,
                      })
                    }
                  >
                    <Trash2 className="size-4" />
                    Delete project
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDeleteDialog
        isOpen={deleteTarget !== null}
        title="Delete this project?"
        description={
          deleteTarget
            ? `Deleting “${deleteTarget.name}” also permanently removes ${deleteTarget.taskCount} task${deleteTarget.taskCount === 1 ? '' : 's'} and ${deleteTarget.deliverableCount} deliverable${deleteTarget.deliverableCount === 1 ? '' : 's'} linked to it. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete project"
        isDeleting={deletingProjectId === deleteTarget?.id}
        onClose={() => {
          if (!deletingProjectId) {
            setDeleteTarget(null);
          }
        }}
        onConfirm={() => void handleDeleteProject()}
      />

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-600">
        <CircleDotDashed className="mr-2 inline size-4 text-brand-600" />
        Use the status control on every project to keep the dashboard metrics current.
      </div>
    </section>
  );
}
