import type { FormEvent } from 'react';
import { useState } from 'react';
import {
  Building2,
  Mail,
  Phone,
  Plus,
  Trash2,
  UserRound,
  UsersRound,
} from 'lucide-react';
import { useSearchParams } from 'react-router';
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
import type { ClientStatus } from '../types/studioflow';
import { formatStatus, getClientStatusTone } from '../lib/status';

type ClientFormErrors = {
  name?: string;
  email?: string;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ClientsPage() {
  const [searchParams] = useSearchParams();
  const {
    clients,
    isLoading,
    error,
    refreshData,
    createClient,
    deleteClient,
    updateClientStatus,
  } = useCoreData();

  const [isCreateOpen, setIsCreateOpen] = useState(
    () => searchParams.get('create') === '1',
  );
  const [name, setName] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [status, setStatus] = useState<ClientStatus>('lead');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<ClientFormErrors>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updatingClientId, setUpdatingClientId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [deletingClientId, setDeletingClientId] = useState<string | null>(null);

  function resetForm() {
    setName('');
    setContactName('');
    setEmail('');
    setPhone('');
    setStatus('lead');
    setNotes('');
    setErrors({});
    setNotice(null);
  }

  function closeForm() {
    setIsCreateOpen(false);
    resetForm();
  }

  function validateForm(): ClientFormErrors {
    const nextErrors: ClientFormErrors = {};

    if (name.trim().length < 2) {
      nextErrors.name = 'Enter a client or company name.';
    }

    if (email.trim() && !emailPattern.test(email)) {
      nextErrors.email = 'Enter a valid email address.';
    }

    return nextErrors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validateForm();
    setErrors(nextErrors);
    setNotice(null);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    const result = await createClient({
      name,
      contactName,
      email,
      phone,
      status,
      notes,
    });

    setIsSubmitting(false);

    if (result.error) {
      setNotice(result.error);
      return;
    }

    closeForm();
  }

  async function handleStatusChange(
    clientId: string,
    nextStatus: ClientStatus,
  ) {
    setUpdatingClientId(clientId);
    setNotice(null);

    const result = await updateClientStatus(clientId, nextStatus);

    setUpdatingClientId(null);

    if (result.error) {
      setNotice(result.error);
    }
  }

  async function handleDeleteClient() {
    if (!deleteTarget) {
      return;
    }

    setDeletingClientId(deleteTarget.id);
    setNotice(null);

    const result = await deleteClient(deleteTarget.id);

    setDeletingClientId(null);

    if (result.error) {
      setNotice(result.error);
      return;
    }

    setDeleteTarget(null);
  }

  if (isLoading) {
    return <ContentLoader label="Loading clients..." />;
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
        title="Clients"
        description="Keep company contacts, relationship status, and notes connected to the work you deliver."
        action={
          <Button
            type="button"
            size="md"
            onClick={() => setIsCreateOpen(true)}
          >
            <Plus className="size-4" />
            Add client
          </Button>
        }
      />

      {notice ? <StatusAlert variant="error">{notice}</StatusAlert> : null}

      {isCreateOpen ? (
        <section className="rounded-3xl border border-brand-100 bg-white p-5 shadow-xl shadow-brand-100/30 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">
                New relationship
              </p>
              <h3 className="mt-2 text-xl font-semibold tracking-tight text-slate-950">
                Add a client
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Save the contact details you need before assigning work.
              </p>
            </div>

            <Button type="button" variant="ghost" size="sm" onClick={closeForm}>
              Cancel
            </Button>
          </div>

          <form className="mt-7 grid gap-5 md:grid-cols-2" onSubmit={handleSubmit} noValidate>
            <TextInput
              id="client-name"
              label="Company or client name"
              placeholder="Northstar Coffee"
              icon={Building2}
              value={name}
              error={errors.name}
              onChange={(event) => {
                setName(event.target.value);
                setErrors((currentErrors) => ({
                  ...currentErrors,
                  name: undefined,
                }));
              }}
            />

            <TextInput
              id="client-contact"
              label="Primary contact"
              placeholder="Ayesha Khan"
              icon={UserRound}
              value={contactName}
              onChange={(event) => setContactName(event.target.value)}
            />

            <TextInput
              id="client-email"
              label="Email address"
              type="email"
              placeholder="ayesha@northstar.com"
              icon={Mail}
              value={email}
              error={errors.email}
              onChange={(event) => {
                setEmail(event.target.value);
                setErrors((currentErrors) => ({
                  ...currentErrors,
                  email: undefined,
                }));
              }}
            />

            <TextInput
              id="client-phone"
              label="Phone number"
              type="tel"
              placeholder="+92 300 1234567"
              icon={Phone}
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
            />

            <SelectInput
              id="client-status"
              label="Relationship stage"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as ClientStatus)
              }
            >
              <option value="lead">Lead</option>
              <option value="active">Active client</option>
              <option value="inactive">Inactive</option>
            </SelectInput>

            <div className="md:col-span-2">
              <TextareaInput
                id="client-notes"
                label="Internal notes"
                placeholder="Brand preferences, decision makers, service notes..."
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 md:col-span-2">
              <Button type="submit" isLoading={isSubmitting}>
                Save client
              </Button>
              <p className="text-sm text-slate-500">
                You can link this client to projects immediately after saving.
              </p>
            </div>
          </form>
        </section>
      ) : null}

      {clients.length === 0 ? (
        <EmptyState
          icon={UsersRound}
          title="No client relationships yet"
          description="Add your first client so projects, tasks, and deliverables have a clear business context."
          actionLabel="Add your first client"
          onAction={() => setIsCreateOpen(true)}
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {clients.map((client) => (
            <article
              key={client.id}
              className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 transition duration-200 hover:-translate-y-0.5 hover:border-brand-100 hover:shadow-lg hover:shadow-slate-200/60 sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                    <Building2 className="size-5" />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-slate-900">
                      {client.name}
                    </h3>
                    <p className="mt-1 truncate text-sm text-slate-500">
                      {client.contact_name || 'No primary contact added'}
                    </p>
                  </div>
                </div>

                <StatusBadge tone={getClientStatusTone(client.status)}>
                  {formatStatus(client.status)}
                </StatusBadge>
              </div>

              <div className="mt-6 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
                <p className="flex items-center gap-2">
                  <Mail className="size-4 shrink-0 text-slate-400" />
                  <span className="truncate">{client.email || 'No email added'}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="size-4 shrink-0 text-slate-400" />
                  <span className="truncate">{client.phone || 'No phone added'}</span>
                </p>
              </div>

              {client.notes ? (
                <p className="mt-5 rounded-2xl bg-slate-50 p-3 text-sm leading-6 text-slate-600">
                  {client.notes}
                </p>
              ) : null}

              <div className="mt-5 border-t border-slate-100 pt-5">
                <label className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Update relationship stage
                  <select
                    value={client.status}
                    disabled={updatingClientId === client.id}
                    onChange={(event) =>
                      void handleStatusChange(
                        client.id,
                        event.target.value as ClientStatus,
                      )
                    }
                    className="mt-2 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <option value="lead">Lead</option>
                    <option value="active">Active client</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </label>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="mt-3 text-red-600 hover:bg-red-50 hover:text-red-700"
                  onClick={() =>
                    setDeleteTarget({ id: client.id, name: client.name })
                  }
                >
                  <Trash2 className="size-4" />
                  Delete client
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDeleteDialog
        isOpen={deleteTarget !== null}
        title="Delete this client?"
        description={
          deleteTarget
            ? `Deleting “${deleteTarget.name}” removes this client record. Existing projects will remain, but their client link will be cleared. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete client"
        isDeleting={deletingClientId === deleteTarget?.id}
        onClose={() => {
          if (!deletingClientId) {
            setDeleteTarget(null);
          }
        }}
        onConfirm={() => void handleDeleteClient()}
      />
    </section>
  );
}
