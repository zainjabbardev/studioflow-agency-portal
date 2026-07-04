import type { FormEvent } from 'react';
import { useMemo, useState } from 'react';
import {
  CalendarDays,
  FileCheck2,
  FileText,
  Plus,
  Send,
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
  getDeliverableStatusTone,
} from '../lib/status';
import type { DeliverableStatus } from '../types/studioflow';

type DeliverableFormErrors = {
  projectId?: string;
  title?: string;
};

export function DeliverablesPage() {
  const [searchParams] = useSearchParams();
  const {
    projects,
    deliverables,
    isLoading,
    error,
    refreshData,
    createDeliverable,
    deleteDeliverable,
    updateDeliverableStatus,
  } = useCoreData();

  const [isCreateOpen, setIsCreateOpen] = useState(
    () => searchParams.get('create') === '1',
  );
  const [projectId, setProjectId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [errors, setErrors] = useState<DeliverableFormErrors>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updatingDeliverableId, setUpdatingDeliverableId] = useState<
    string | null
  >(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [deletingDeliverableId, setDeletingDeliverableId] = useState<
    string | null
  >(null);

  const projectNameById = useMemo(
    () => new Map(projects.map((project) => [project.id, project.name])),
    [projects],
  );

  function resetForm() {
    setProjectId('');
    setTitle('');
    setDescription('');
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

    const nextErrors: DeliverableFormErrors = {};

    if (!projectId) {
      nextErrors.projectId = 'Choose the project for this deliverable.';
    }

    if (title.trim().length < 2) {
      nextErrors.title = 'Enter a deliverable title with at least 2 characters.';
    }

    setErrors(nextErrors);
    setNotice(null);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    const result = await createDeliverable({
      projectId,
      title,
      description,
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
    deliverableId: string,
    nextStatus: DeliverableStatus,
  ) {
    setUpdatingDeliverableId(deliverableId);
    setNotice(null);

    const result = await updateDeliverableStatus(deliverableId, nextStatus);

    setUpdatingDeliverableId(null);

    if (result.error) {
      setNotice(result.error);
    }
  }

  async function handleDeleteDeliverable() {
    if (!deleteTarget) {
      return;
    }

    setDeletingDeliverableId(deleteTarget.id);
    setNotice(null);

    const result = await deleteDeliverable(deleteTarget.id);

    setDeletingDeliverableId(null);

    if (result.error) {
      setNotice(result.error);
      return;
    }

    setDeleteTarget(null);
  }

  if (isLoading) {
    return <ContentLoader label="Loading deliverables..." />;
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

  const canCreateDeliverable = projects.length > 0;

  return (
    <section className="space-y-8">
      <PageHeading
        title="Deliverables"
        description="Keep client-facing work in a review workflow: draft, in review, changes requested, and approved."
        action={
          canCreateDeliverable ? (
            <Button type="button" onClick={() => setIsCreateOpen(true)}>
              <Plus className="size-4" />
              Add deliverable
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

      {isCreateOpen && canCreateDeliverable ? (
        <section className="rounded-3xl border border-brand-100 bg-white p-5 shadow-xl shadow-brand-100/30 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">
                Review workflow
              </p>
              <h3 className="mt-2 text-xl font-semibold tracking-tight text-slate-950">
                Add a deliverable
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Create a visible record for a design, document, build, or other item that needs review.
              </p>
            </div>

            <Button type="button" variant="ghost" size="sm" onClick={closeForm}>
              Cancel
            </Button>
          </div>

          <form className="mt-7 grid gap-5 md:grid-cols-2" onSubmit={handleSubmit} noValidate>
            <SelectInput
              id="deliverable-project"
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
              id="deliverable-title"
              label="Deliverable title"
              placeholder="Homepage design v1"
              icon={FileText}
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

            <TextInput
              id="deliverable-due-date"
              label="Review deadline"
              type="date"
              icon={CalendarDays}
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
            />

            <div className="hidden md:block" />

            <div className="md:col-span-2">
              <TextareaInput
                id="deliverable-description"
                label="Review notes"
                placeholder="Explain what the client should review, what changed, and what decision is needed."
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </div>

            <div className="md:col-span-2">
              <Button type="submit" isLoading={isSubmitting}>
                Create deliverable
              </Button>
            </div>
          </form>
        </section>
      ) : null}

      {!canCreateDeliverable ? (
        <EmptyState
          icon={FileCheck2}
          title="Create a project before adding deliverables"
          description="Deliverables stay traceable when each review item is attached to the project that produced it."
          actionLabel="Create a project"
          actionTo="/projects?create=1"
        />
      ) : deliverables.length === 0 ? (
        <EmptyState
          icon={FileCheck2}
          title="No deliverables waiting for review"
          description="Create the first client-facing item, then move it through draft, review, changes requested, and approval."
          actionLabel="Add your first deliverable"
          onAction={() => setIsCreateOpen(true)}
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {deliverables.map((deliverable) => (
            <article
              key={deliverable.id}
              className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 transition duration-200 hover:-translate-y-0.5 hover:border-brand-100 hover:shadow-lg hover:shadow-slate-200/60 sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                    <FileCheck2 className="size-5" />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate text-lg font-semibold tracking-tight text-slate-950">
                      {deliverable.title}
                    </h3>
                    <p className="mt-1 truncate text-sm text-slate-500">
                      {projectNameById.get(deliverable.project_id) ??
                        'Project unavailable'}
                    </p>
                  </div>
                </div>

                <StatusBadge
                  tone={getDeliverableStatusTone(deliverable.status)}
                >
                  {formatStatus(deliverable.status)}
                </StatusBadge>
              </div>

              <p className="mt-5 min-h-12 text-sm leading-6 text-slate-600">
                {deliverable.description || 'No review notes added yet.'}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-slate-50 p-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                    Review deadline
                  </p>
                  <p className="mt-2 text-sm font-semibold text-slate-900">
                    {formatShortDate(deliverable.due_date)}
                  </p>
                </div>

                <Send className="size-5 text-brand-600" />
              </div>

              <div className="mt-5 border-t border-slate-100 pt-5">
                <label className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Review status
                  <select
                    value={deliverable.status}
                    disabled={updatingDeliverableId === deliverable.id}
                    onChange={(event) =>
                      void handleStatusChange(
                        deliverable.id,
                        event.target.value as DeliverableStatus,
                      )
                    }
                    className="mt-2 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <option value="draft">Draft</option>
                    <option value="in_review">In review</option>
                    <option value="changes_requested">Changes requested</option>
                    <option value="approved">Approved</option>
                  </select>
                </label>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="mt-3 text-red-600 hover:bg-red-50 hover:text-red-700"
                  onClick={() =>
                    setDeleteTarget({ id: deliverable.id, title: deliverable.title })
                  }
                >
                  <Trash2 className="size-4" />
                  Delete deliverable
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDeleteDialog
        isOpen={deleteTarget !== null}
        title="Delete this deliverable?"
        description={
          deleteTarget
            ? `Deleting “${deleteTarget.title}” removes this review item permanently. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete deliverable"
        isDeleting={deletingDeliverableId === deleteTarget?.id}
        onClose={() => {
          if (!deletingDeliverableId) {
            setDeleteTarget(null);
          }
        }}
        onConfirm={() => void handleDeleteDeliverable()}
      />
    </section>
  );
}
