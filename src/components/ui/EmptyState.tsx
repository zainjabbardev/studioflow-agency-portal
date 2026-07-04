import type { LucideIcon } from 'lucide-react';
import { Sparkles } from 'lucide-react';
import { Link } from 'react-router';

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel: string;
  actionTo?: string;
  onAction?: () => void;
};

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
}: EmptyStateProps) {
  const actionClassName =
    'mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-700 hover:shadow-brand-600/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600';

  return (
    <div className="grid min-h-96 place-items-center rounded-3xl border border-dashed border-slate-300 bg-white p-6 text-center shadow-sm shadow-slate-200/40 sm:p-10">
      <div className="max-w-md">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-600">
          <Icon className="size-7" />
        </div>

        <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
          <Sparkles className="size-3.5 text-brand-600" />
          Your workspace is ready
        </div>

        <h3 className="mt-5 text-xl font-semibold tracking-tight text-slate-950">
          {title}
        </h3>

        <p className="mt-3 leading-7 text-slate-600">{description}</p>

        {actionTo ? (
          <Link to={actionTo} className={actionClassName}>
            {actionLabel}
          </Link>
        ) : (
          <button type="button" onClick={onAction} className={actionClassName}>
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}
