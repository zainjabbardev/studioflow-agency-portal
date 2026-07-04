import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  FolderKanban,
  Layers3,
  LockKeyhole,
  Menu,
  UsersRound,
  X,
} from 'lucide-react';
import { Link } from 'react-router';
import heroGraphic from '../assets/hero.png';
import { siteConfig } from '../config/site';

const productProof = [
  'Secure email/password authentication',
  'Workspace-scoped PostgreSQL data',
  'Responsive dashboard and mobile navigation',
  'Clients, projects, tasks, and deliverables',
] as const;

const productAreas = [
  {
    title: 'Client relationships',
    description:
      'Store the people and companies behind the work before project execution begins.',
    icon: UsersRound,
  },
  {
    title: 'Project operations',
    description:
      'Plan status, priority, deadlines, and client context in one controlled workflow.',
    icon: FolderKanban,
  },
  {
    title: 'Approval visibility',
    description:
      'Track deliverables from draft through review, requested changes, and approval.',
    icon: FileCheck2,
  },
] as const;

export function LandingPage() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  function closeMobileMenu() {
    setIsMobileMenuOpen(false);
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-slate-50 text-slate-950">
      <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-slate-50/90 backdrop-blur">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
          <Link
            to="/"
            className="inline-flex items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600"
          >
            <div className="grid size-10 place-items-center rounded-2xl bg-brand-600 text-white shadow-lg shadow-brand-600/25">
              <Layers3 className="size-5" />
            </div>
            <span className="text-lg font-semibold tracking-tight">
              {siteConfig.name}
            </span>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-semibold text-slate-600 md:flex">
            <a href="#features" className="transition hover:text-brand-700">
              Product
            </a>
            <a href="#workflow" className="transition hover:text-brand-700">
              Workflow
            </a>
            <a href="#security" className="transition hover:text-brand-700">
              Security
            </a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              to="/login"
              className="inline-flex h-10 items-center justify-center rounded-xl px-4 text-sm font-semibold text-slate-700 transition hover:bg-white hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
            >
              Sign in
            </Link>
            <Link
              to="/signup"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-700 hover:shadow-brand-600/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
            >
              Create workspace
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((currentValue) => !currentValue)}
            className="grid size-10 place-items-center rounded-xl text-slate-600 transition hover:bg-white hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 md:hidden"
            aria-label={isMobileMenuOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>

        {isMobileMenuOpen ? (
          <div className="border-t border-slate-200 bg-white px-5 py-4 shadow-lg shadow-slate-200/50 md:hidden">
            <nav className="mx-auto grid max-w-7xl gap-2 text-sm font-semibold text-slate-700">
              <a href="#features" onClick={closeMobileMenu} className="rounded-xl px-3 py-2.5 hover:bg-slate-50">
                Product
              </a>
              <a href="#workflow" onClick={closeMobileMenu} className="rounded-xl px-3 py-2.5 hover:bg-slate-50">
                Workflow
              </a>
              <a href="#security" onClick={closeMobileMenu} className="rounded-xl px-3 py-2.5 hover:bg-slate-50">
                Security
              </a>
              <div className="mt-2 grid grid-cols-2 gap-3">
                <Link
                  to="/login"
                  onClick={closeMobileMenu}
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 text-slate-700"
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  onClick={closeMobileMenu}
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-brand-600 text-white"
                >
                  Create workspace
                </Link>
              </div>
            </nav>
          </div>
        ) : null}
      </header>

      <section className="relative isolate overflow-hidden bg-ink-950 px-5 pb-20 pt-16 text-white sm:px-8 sm:pb-28 sm:pt-24 lg:px-10">
        <div className="absolute -left-28 top-0 size-112 rounded-full bg-brand-500/25 blur-3xl" />
        <div className="absolute -bottom-32 right-0 size-128 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div className="max-w-3xl animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-300/20 bg-brand-400/10 px-3 py-1.5 text-sm font-semibold text-brand-100">
              <CheckCircle2 className="size-4 text-emerald-400" />
              Full-stack agency operations platform
            </div>

            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Client work, projects, and approvals in one focused workspace.
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
              StudioFlow gives modern agencies a controlled way to manage clients,
              track project execution, coordinate tasks, and monitor deliverable
              review states without scattered spreadsheets or messages.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/signup"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-ink-950 shadow-xl shadow-slate-950/20 transition hover:-translate-y-0.5 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Build a workspace
                <ArrowRight className="size-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex h-12 items-center justify-center rounded-xl border border-white/15 px-5 text-sm font-semibold text-white transition hover:border-brand-300/50 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Open the product
              </Link>
            </div>

            <ul className="mt-9 grid gap-3 text-sm text-slate-200 sm:grid-cols-2">
              {productProof.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-xl animate-fade-up [animation-delay:120ms]">
            <div className="absolute -right-5 -top-10 hidden w-44 sm:block">
              <img src={heroGraphic} alt="Abstract StudioFlow platform layers" className="w-full opacity-85" />
            </div>

            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/10 p-3 shadow-2xl shadow-slate-950/30 backdrop-blur sm:p-4">
              <div className="rounded-2xl bg-slate-50 p-4 text-slate-950 sm:p-5">
                <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="grid size-9 place-items-center rounded-xl bg-brand-600 text-white">
                      <Layers3 className="size-4" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-500">Northstar Studio</p>
                      <p className="text-sm font-semibold">Workspace overview</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                    Live workflow
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3">
                  {[
                    ['Active projects', '04'],
                    ['Tasks complete', '72%'],
                    ['In review', '03'],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-xl border border-slate-200 bg-white p-3">
                      <p className="text-xs leading-4 text-slate-500">{label}</p>
                      <p className="mt-2 text-xl font-semibold tracking-tight">{value}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold">E-commerce redesign</p>
                      <p className="mt-1 text-xs text-slate-500">Northstar Coffee · Due in 6 days</p>
                    </div>
                    <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">
                      Active
                    </span>
                  </div>
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full w-[72%] rounded-full bg-brand-600" />
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-brand-50 p-3">
                    <p className="text-xs font-semibold text-brand-700">Client approval</p>
                    <p className="mt-1 text-xs leading-5 text-brand-700/75">Homepage design is waiting for feedback.</p>
                  </div>
                  <div className="rounded-xl bg-emerald-50 p-3">
                    <p className="text-xs font-semibold text-emerald-700">Task completion</p>
                    <p className="mt-1 text-xs leading-5 text-emerald-700/75">18 of 25 project tasks are complete.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">
              Product capabilities
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              Designed around the real lifecycle of agency work.
            </h2>
            <p className="mt-4 leading-7 text-slate-600">
              Every area is connected to one workspace, so clients, projects,
              delivery tasks, and review states remain organized as work moves forward.
            </p>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {productAreas.map((area) => {
              const Icon = area.icon;
              return (
                <article key={area.title} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/50 transition hover:-translate-y-1 hover:border-brand-100 hover:shadow-xl hover:shadow-slate-200/70">
                  <div className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                    <Icon className="size-6" />
                  </div>
                  <h3 className="mt-6 text-lg font-semibold text-slate-950">{area.title}</h3>
                  <p className="mt-3 leading-7 text-slate-600">{area.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="workflow" className="border-y border-slate-200 bg-white px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">
              One practical workflow
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              Start with the relationship. Finish with approval.
            </h2>
            <p className="mt-4 leading-7 text-slate-600">
              StudioFlow turns fragmented agency delivery into a visible chain of ownership and progress.
            </p>
          </div>

          <ol className="grid gap-4 sm:grid-cols-3">
            {[
              ['01', 'Add client', 'Capture the business context and primary contact.'],
              ['02', 'Create project', 'Set priority, dates, and work scope around that client.'],
              ['03', 'Track delivery', 'Manage tasks and deliverables through review and approval.'],
            ].map(([number, title, description]) => (
              <li key={number} className="rounded-2xl bg-slate-50 p-5">
                <p className="text-sm font-bold text-brand-600">{number}</p>
                <h3 className="mt-5 font-semibold text-slate-950">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="security" className="px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="rounded-3xl bg-ink-950 p-7 text-white sm:p-9">
            <div className="grid size-12 place-items-center rounded-2xl bg-brand-500/20 text-brand-200">
              <LockKeyhole className="size-6" />
            </div>
            <h2 className="mt-6 text-3xl font-semibold tracking-tight">Security is part of the product model.</h2>
            <p className="mt-4 leading-7 text-slate-300">
              Authentication, protected routes, workspace membership checks, and PostgreSQL Row Level Security are built into StudioFlow’s architecture.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ['Authentication', 'Email/password sign-in, confirmation, reset flow, and persistent sessions.'],
              ['Workspace isolation', 'Records are linked to organizations and queried inside the active workspace.'],
              ['Route protection', 'Unauthenticated users cannot open the application workspace routes.'],
              ['Database controls', 'RLS policies enforce membership boundaries at the PostgreSQL layer.'],
            ].map(([title, description]) => (
              <article key={title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40">
                <p className="font-semibold text-slate-950">{title}</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 pb-20 sm:px-8 lg:px-10 lg:pb-28">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 rounded-3xl bg-brand-600 p-7 text-white shadow-xl shadow-brand-600/20 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-100">Ready for focused work</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight">Create a secure workspace and run your client delivery in one place.</h2>
          </div>
          <Link
            to="/signup"
            className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-brand-700 transition hover:-translate-y-0.5 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Create workspace
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-slate-200 px-5 py-7 sm:px-8 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {siteConfig.name}. Agency workflow software.</p>
          <p>React · TypeScript · Supabase · PostgreSQL RLS</p>
        </div>
      </footer>
    </main>
  );
}
