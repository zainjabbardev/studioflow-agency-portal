import { LoaderCircle } from 'lucide-react';
import { siteConfig } from '../../config/site';

export function AuthLoadingScreen() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 p-6">
      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-medium text-slate-600 shadow-lg shadow-slate-200/60">
        <LoaderCircle className="size-5 animate-spin text-brand-600" />
        Checking your {siteConfig.name} session...
      </div>
    </main>
  );
}