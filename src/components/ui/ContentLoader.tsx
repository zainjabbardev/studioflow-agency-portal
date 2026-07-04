import { LoaderCircle } from 'lucide-react';

type ContentLoaderProps = {
  label?: string;
};

export function ContentLoader({
  label = 'Loading workspace data...',
}: ContentLoaderProps) {
  return (
    <div className="grid min-h-64 place-items-center rounded-3xl border border-slate-200 bg-white p-8 shadow-sm shadow-slate-200/40">
      <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
        <LoaderCircle className="size-5 animate-spin text-brand-600" />
        {label}
      </div>
    </div>
  );
}
