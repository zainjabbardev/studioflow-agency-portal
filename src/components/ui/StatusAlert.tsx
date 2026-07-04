import type { ReactNode } from 'react';
import { CircleAlert, CircleCheck, Info } from 'lucide-react';
import { cn } from '../../lib/utils';

type StatusAlertVariant = 'info' | 'success' | 'error';

type StatusAlertProps = {
  children: ReactNode;
  variant?: StatusAlertVariant;
  className?: string;
};

const iconByVariant = {
  info: Info,
  success: CircleCheck,
  error: CircleAlert,
} as const;

const classByVariant: Record<StatusAlertVariant, string> = {
  info: 'border-brand-100 bg-brand-50 text-brand-700',
  success: 'border-emerald-100 bg-emerald-50 text-emerald-700',
  error: 'border-red-100 bg-red-50 text-red-700',
};

export function StatusAlert({
  children,
  variant = 'info',
  className,
}: StatusAlertProps) {
  const Icon = iconByVariant[variant];

  return (
    <div
      className={cn(
        'flex gap-3 rounded-xl border p-4 text-sm leading-6',
        classByVariant[variant],
        className,
      )}
      role={variant === 'error' ? 'alert' : 'status'}
      aria-live="polite"
    >
      <Icon className="mt-0.5 size-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
}