import type { TextareaHTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

type TextareaInputProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  id: string;
  label: string;
  hint?: string;
  error?: string;
};

export function TextareaInput({
  id,
  label,
  hint,
  error,
  className,
  ...textareaProps
}: TextareaInputProps) {
  const descriptionIds = [
    hint ? `${id}-hint` : undefined,
    error ? `${id}-error` : undefined,
    textareaProps['aria-describedby'],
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

      <textarea
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={descriptionIds || undefined}
        className={cn(
          'mt-2 min-h-28 w-full resize-y rounded-xl border bg-white px-3.5 py-3 text-sm leading-6 text-slate-900 outline-none transition duration-200',
          'placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-100',
          error
            ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
            : 'border-slate-200',
          className,
        )}
        {...textareaProps}
      />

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
