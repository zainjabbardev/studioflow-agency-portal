import type { FormEvent } from 'react';
import { useMemo, useState } from 'react';
import {
  CalendarDays,
  ListTodo,
  Plus,
  Sparkles,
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
  getTaskStatusTone,
} from '../lib/status';
import type { ProjectPriority, TaskStatus } from '../types/studioflow';

type TaskFormErrors = {
  projectId?: string;
  title?: string;
};

export function TasksPage() {
  const [searchParams] = useSearchParams();
  const {
    projects,
    tasks,
    isLoading,
    error,
    refreshData,
    createTask,
    deleteTask,
    updateTaskStatus,
  } = useCoreData();

  const [isCreateOpen, setIsCreateOpen] = useState(
    () => searchParams.get('create') === '1',
  );
  const [projectId, setProjectId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<ProjectPriority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [errors, setErrors] = useState<TaskFormErrors>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);

  const projectNameById = useMemo(
    () => new Map(projects.map((project) => [project.id, project.name])),
    [projects],
  );

  function resetForm() {
    setProjectId('');
    setTitle('');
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

    const nextErrors: TaskFormErrors = {};

    if (!projectId) {
      nextErrors.projectId = 'Choose the project this task belongs to.';
    }

    if (title.trim().length < 2) {
      nextErrors.title = 'Enter a task title with at least 2 characters.';
    }

    setErrors(nextErrors);
    setNotice(null);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    const result = await createTask({
      projectId,
      title,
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

  async function handleStatusChange(taskId: string, nextStatus: TaskStatus) {
    setUpdatingTaskId(taskId);
    setNotice(null);

    const result = await updateTaskStatus(taskId, nextStatus);

    setUpdatingTaskId(null);

    if (result.error) {
      setNotice(result.error);
    }
  }

  async function handleDeleteTask() {
    if (!deleteTarget) {
      return;
    }

    setDeletingTaskId(deleteTarget.id);
    setNotice(null);

    const result = await deleteTask(deleteTarget.id);

    setDeletingTaskId(null);

    if (result.error) {
      setNotice(result.error);
      return;
    }

    setDeleteTarget(null);
  }

  if (isLoading) {
    return <ContentLoader label="Loading tasks..." />;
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

  const canCreateTask = projects.length > 0;

  return (
    <section className="space-y-8">
      <PageHeading
        title="Tasks"
        description="Break each project into clear, status-driven next actions so delivery work does not get lost."
        action={
          canCreateTask ? (
            <Button type="button" onClick={() => setIsCreateOpen(true)}>
              <Plus className="size-4" />
              Add task
            </Button>
          ) : (
            <Link
              to="/projects?create=1"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-700 hover:shadow-brand-600/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
            >
              <Plus className="size-4" />
              Create project first
            </Link>
          )
        }
      />

      {notice ? <StatusAlert variant="error">{notice}</StatusAlert> : null}

      {isCreateOpen && canCreateTask ? (
        <section className="rounded-3xl border border-brand-100 bg-white p-5 shadow-xl shadow-brand-100/30 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">
                Project action
              </p>
              <h3 className="mt-2 text-xl font-semibold tracking-tight text-slate-950">
                Add a task
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Give work an owner later; for now, make its project, priority, and due date visible.
              </p>
            </div>

            <Button type="button" variant="ghost" size="sm" onClick={closeForm}>
              Cancel
            </Button>
          </div>

          <form className="mt-7 grid gap-5 md:grid-cols-2" onSubmit={handleSubmit} noValidate>
            <SelectInput
              id="task-project"
              label="Project"
              value={projectId}
              error={errors.projectId}
              onChange={(event) => {
                setProjectId(event.target.value);
                setErrors((currentErrors) => ({
                  ...currentErrors,
                  projectId: undefined,
                }));
              }}
            >
              <option value="">Select a project</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </SelectInput>

            <TextInput
              id="task-title"
              label="Task title"
              placeholder="Prepare homepage wireframe"
              icon={ListTodo}
              value={title}
              error={errors.title}
              onChange={(event) => {
                setTitle(event.target.value);
                setErrors((currentErrors) => ({
                  ...currentErrors,
                  title: undefined,
                }));
              }}
            />

            <SelectInput
              id="task-priority"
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
              id="task-due-date"
              label="Due date"
              type="date"
              icon={CalendarDays}
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
            />

            <div className="md:col-span-2">
              <TextareaInput
                id="task-description"
                label="Task details"
                placeholder="Add enough context so anyone on the agency team can understand the next step."
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </div>

            <div className="md:col-span-2">
              <Button type="submit" isLoading={isSubmitting}>
                Create task
              </Button>
            </div>
          </form>
        </section>
      ) : null}

      {!canCreateTask ? (
        <EmptyState
          icon={ListTodo}
          title="Create a project before creating tasks"
          description="Tasks must belong to a project, which keeps your client work organized from the first action onward."
          actionLabel="Create a project"
          actionTo="/projects?create=1"
        />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={ListTodo}
          title="No tasks in this workspace yet"
          description="Create the next action for any project to begin tracking momentum, due dates, and completed work."
          actionLabel="Add your first task"
          onAction={() => setIsCreateOpen(true)}
        />
      ) : (
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm shadow-slate-200/40">
          <div className="hidden grid-cols-[1.2fr_0.8fr_0.55fr_0.6fr_0.7fr] gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 lg:grid">
            <span>Task</span>
            <span>Project</span>
            <span>Priority</span>
            <span>Due date</span>
            <span>Status</span>
          </div>

          <div className="divide-y divide-slate-100">
            {tasks.map((task) => (
              <article
                key={task.id}
                className="grid gap-4 px-5 py-5 lg:grid-cols-[1.2fr_0.8fr_0.55fr_0.6fr_0.7fr] lg:items-center"
              >
                <div>
                  <p className="font-semibold text-slate-900">{task.title}</p>
                  <p className="mt-1 line-clamp-2 text-sm leading-6 text-slate-600">
                    {task.description || 'No task details added.'}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 lg:hidden">
                    Project
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-700 lg:mt-0">
                    {projectNameById.get(task.project_id) ?? 'Project unavailable'}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 lg:hidden">
                    Priority
                  </p>
                  <div className="mt-1 lg:mt-0">
                    <StatusBadge tone={getPriorityTone(task.priority)}>
                      {formatStatus(task.priority)}
                    </StatusBadge>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 lg:hidden">
                    Due date
                  </p>
                  <p className="mt-1 text-sm text-slate-600 lg:mt-0">
                    {formatShortDate(task.due_date)}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 lg:hidden">
                    Status
                  </p>
                  <div className="mt-1 flex items-center gap-2 lg:mt-0">
                    <StatusBadge tone={getTaskStatusTone(task.status)}>
                      {formatStatus(task.status)}
                    </StatusBadge>
                    <select
                      aria-label={`Update status for ${task.title}`}
                      value={task.status}
                      disabled={updatingTaskId === task.id}
                      onChange={(event) =>
                        void handleStatusChange(
                          task.id,
                          event.target.value as TaskStatus,
                        )
                      }
                      className="h-8 min-w-0 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-600 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <option value="todo">To do</option>
                      <option value="in_progress">In progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="mt-2 h-8 px-2 text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
                    onClick={() =>
                      setDeleteTarget({ id: task.id, title: task.title })
                    }
                  >
                    <Trash2 className="size-3.5" />
                    Delete
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      <ConfirmDeleteDialog
        isOpen={deleteTarget !== null}
        title="Delete this task?"
        description={
          deleteTarget
            ? `Deleting “${deleteTarget.title}” removes this task from its project. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete task"
        isDeleting={deletingTaskId === deleteTarget?.id}
        onClose={() => {
          if (!deletingTaskId) {
            setDeleteTarget(null);
          }
        }}
        onConfirm={() => void handleDeleteTask()}
      />

      <div className="rounded-2xl border border-brand-100 bg-brand-50/60 p-4 text-sm leading-6 text-brand-800">
        <Sparkles className="mr-2 inline size-4 text-brand-600" />
        Changing a task to <strong>Completed</strong> immediately updates the dashboard task-completion metric.
      </div>
    </section>
  );
}
