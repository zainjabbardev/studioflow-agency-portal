import { AlertTriangle, Trash2, X } from 'lucide-react';
import { Button } from './Button';

type ConfirmDeleteDialogProps = {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  isDeleting?: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export function ConfirmDeleteDialog({
  isOpen,
  title,
  description,
  confirmLabel,
  isDeleting = false,
  onClose,
  onConfirm,
}: ConfirmDeleteDialogProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]"
        onClick={onClose}
        disabled={isDeleting}
        aria-label="Close delete confirmation"
      />

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
        className="relative z-10 w-full max-w-md animate-fade-up rounded-3xl border border-red-100 bg-white p-5 shadow-2xl shadow-slate-950/25 sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="grid size-12 place-items-center rounded-2xl bg-red-50 text-red-600">
            <AlertTriangle className="size-6" />
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="grid size-9 place-items-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
            aria-label="Close delete confirmation"
          >
            <X className="size-5" />
          </button>
        </div>

        <h2
          id="delete-dialog-title"
          className="mt-6 text-xl font-semibold tracking-tight text-slate-950"
        >
          {title}
        </h2>

        <p
          id="delete-dialog-description"
          className="mt-3 text-sm leading-6 text-slate-600"
        >
          {description}
        </p>

        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant="danger"
            isLoading={isDeleting}
            onClick={onConfirm}
          >
            <Trash2 className="size-4" />
            {confirmLabel}
          </Button>
        </div>
      </section>
    </div>
  );
}
