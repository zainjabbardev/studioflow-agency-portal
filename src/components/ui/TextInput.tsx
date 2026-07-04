import type { InputHTMLAttributes, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

export type TextInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'id'
> & {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  icon?: LucideIcon;
  endAdornment?: ReactNode;
};

export function TextInput({
  id,
  label,
  hint,
  error,
  icon: Icon,
  endAdornment,
  className,
  ...inputProps
}: TextInputProps) {
  const descriptionIds = [
    hint ? `${id}-hint` : undefined,
    error ? `${id}-error` : undefined,
    inputProps['aria-describedby'],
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

      <div className="relative mt-2">
        {Icon ? (
          <Icon className="pointer-events-none absolute left-3.5 top-1/2 size-4.5 -translate-y-1/2 text-slate-400" />
        ) : null}

        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={descriptionIds || undefined}
          className={cn(
            'h-11 w-full rounded-xl border bg-white text-sm text-slate-900 outline-none transition duration-200',
            'placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-100',
            Icon ? 'pl-11' : 'px-4',
            endAdornment ? 'pr-11' : 'pr-4',
            error
              ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
              : 'border-slate-200',
            className,
          )}
          {...inputProps}
        />

        {endAdornment ? (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {endAdornment}
          </div>
        ) : null}
      </div>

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