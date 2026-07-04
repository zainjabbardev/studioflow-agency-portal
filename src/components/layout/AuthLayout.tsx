import type { ReactNode } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Layers3,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router';
import { siteConfig } from '../../config/site';

type AuthLayoutProps = {
  children: ReactNode;
};

const benefits = [
  'Organize every client project in one workspace.',
  'Collect feedback and approvals without scattered messages.',
  'Give clients a clear view of progress and deliverables.',
] as const;

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <main className="min-h-screen bg-slate-100 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-7xl overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-2xl shadow-slate-300/40 lg:min-h-[calc(100vh-4rem)] lg:grid-cols-[1.05fr_0.95fr]">
        <aside className="relative hidden overflow-hidden bg-ink-950 p-12 text-white lg:flex lg:flex-col">
          <div className="absolute -left-24 top-0 size-96 rounded-full bg-brand-500/25 blur-3xl" />
          <div className="absolute -bottom-32 right-0 size-96 rounded-full bg-cyan-400/10 blur-3xl" />

          <Link
            to="/login"
            className="relative inline-flex w-fit items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <div className="grid size-11 place-items-center rounded-2xl bg-brand-500 shadow-lg shadow-brand-500/30">
              <Layers3 className="size-5" />
            </div>

            <span className="text-lg font-semibold tracking-tight">
              {siteConfig.name}
            </span>
          </Link>

          <div className="relative my-auto max-w-lg">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-400/20 bg-brand-400/10 px-3 py-1.5 text-sm font-medium text-brand-100">
              <Sparkles className="size-4 text-brand-300" />
              Built for creative agencies
            </div>

            <h1 className="mt-6 text-5xl font-semibold tracking-tight text-balance">
              Client work should feel clear, not chaotic.
            </h1>

            <p className="mt-6 text-lg leading-8 text-slate-300">
              One focused workspace for projects, deliverables, feedback,
              approvals, and client communication.
            </p>

            <ul className="mt-10 space-y-5">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex gap-3 text-sm leading-6 text-slate-200">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-400" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative flex items-center gap-2 text-sm font-medium text-slate-300">
            A professional workflow for modern agencies
            <ArrowUpRight className="size-4 text-brand-300" />
          </div>
        </aside>

        <section className="flex min-h-full items-center justify-center px-5 py-10 sm:px-10 lg:px-16">
          <div className="w-full max-w-md animate-fade-up">
            <Link
              to="/login"
              className="mb-12 inline-flex items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600 lg:hidden"
            >
              <div className="grid size-10 place-items-center rounded-2xl bg-brand-600 text-white shadow-lg shadow-brand-600/20">
                <Layers3 className="size-5" />
              </div>

              <span className="text-lg font-semibold tracking-tight text-slate-950">
                {siteConfig.name}
              </span>
            </Link>

            {children}
          </div>
        </section>
      </div>
    </main>
  );
}