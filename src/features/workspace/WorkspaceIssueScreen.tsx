import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useWorkspace } from './useWorkspace';

type WorkspaceIssueScreenProps = {
  message: string;
};

export function WorkspaceIssueScreen({
  message,
}: WorkspaceIssueScreenProps) {
  const { refreshWorkspace } = useWorkspace();

  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 p-6">
      <section className="w-full max-w-md rounded-3xl border border-red-100 bg-white p-7 shadow-xl shadow-slate-200/60">
        <div className="grid size-12 place-items-center rounded-2xl bg-red-50 text-red-600">
          <AlertTriangle className="size-6" />
        </div>

        <h1 className="mt-6 text-2xl font-semibold tracking-tight text-slate-950">
          Workspace unavailable
        </h1>

        <p className="mt-3 leading-7 text-slate-600">{message}</p>

        <Button
          type="button"
          className="mt-7"
          onClick={() => void refreshWorkspace()}
        >
          <RefreshCw className="size-4" />
          Try again
        </Button>
      </section>
    </main>
  );
}