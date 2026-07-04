import type { SelectHTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

type SelectInputProps = SelectHTMLAttributes<HTMLSelectElement> & {
  id: string;
  label: string;
  hint?: string;
  error?: string;
};

export function SelectInput({
  id,
  label,
  hint,
  error,
  className,
  children,
  ...selectProps
}: SelectInputProps) {
  const descriptionIds = [
    hint ? `${id}-hint` : undefined,
    error ? `${id}-error` : undefined,
    selectProps['aria-describedby'],
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div>
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-slate-800"
      >
        {label}
      </label>

      <select
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={descriptionIds || undefined}
        className={cn(
          'mt-2 h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-slate-900 outline-none transition duration-200',
          'focus:border-brand-500 focus:ring-4 focus:ring-brand-100',
          error
            ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
            : 'border-slate-200',
          className,
        )}
        {...selectProps}
      >
        {children}
      </select>

      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-red-600">
          {error}
        </p>
      ) : null}

      {!error && hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
