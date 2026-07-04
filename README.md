# StudioFlow — Agency Operations Platform

StudioFlow is a portfolio-ready, full-stack agency operations platform built for managing client relationships, projects, tasks, delivery milestones, and review workflows in one secure workspace.

## What it demonstrates

- Supabase email/password authentication, email confirmation, recovery, persistent sessions, and protected routes
- Workspace onboarding with profiles, organizations, organization membership, and PostgreSQL Row Level Security
- Responsive agency dashboard with desktop sidebar, mobile navigation drawer, and route-level lazy loading
- Live client, project, task, and deliverable management workflows
- Form validation, loading states, status changes, dashboard metrics, and activity derived from real Supabase records
- Safe sample-data seeding for empty workspaces to create polished portfolio screenshots
- Confirmed deletion flows for clients, projects, tasks, and deliverables
- Database cascade behavior: deleting a project also deletes its linked tasks and deliverables
- Vercel-ready SPA routing configuration

## Stack

- React 19 + TypeScript
- Vite 8
- Tailwind CSS v4
- React Router
- Supabase Auth + PostgreSQL
- PostgreSQL Row Level Security
- Lucide React
- Vercel

## Local setup

### 1. Install dependencies

```bash
npm ci
```

### 2. Add environment variables

Create `.env.local` in the project root:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
```

Use only the Supabase **Publishable** key in the frontend. Never expose a Supabase secret or `service_role` key.

### 3. Configure Supabase

Run these SQL scripts in the Supabase SQL Editor, in order:

```text
supabase/phase_3_workspace_foundation.sql
supabase/phase_5_core_workflow.sql
supabase/phase_6_portfolio_release.sql
```

### 4. Run StudioFlow

```bash
npm run dev
```

### 5. Verify production quality

```bash
npm run check
```

## Portfolio demo data

After creating an account and workspace, open the dashboard. When the workspace is empty, use **Load demo data**.

The seed creates realistic clients, projects, tasks, and deliverables only when no workspace records already exist. It never overwrites existing work.

## Data deletion behavior

- Deleting a **client** clears that client link from existing projects. The projects remain.
- Deleting a **project** permanently deletes its linked tasks and deliverables through PostgreSQL cascade rules.
- Deleting a **task** or **deliverable** removes only that item.
- Every destructive action requires explicit confirmation in the UI.

## Deploy to Vercel

Read the complete deployment procedure in [`DEPLOY_VERCEL.md`](./DEPLOY_VERCEL.md).

## Final quality checklist

- [ ] `npm ci` passes
- [ ] `npm run check` passes
- [ ] All three Supabase SQL scripts have run
- [ ] `.env.local` is not committed to GitHub
- [ ] Demo data is loaded for screenshots, if required
- [ ] Deployed URL is configured in Supabase Auth URL Configuration
- [ ] Sign-up, sign-in, password reset, direct routes, and delete flows have been tested in production

## Honest scope statement

Implemented now: authentication, workspace isolation, RLS, responsive navigation, clients, projects, tasks, deliverables, status workflows, dashboard metrics, demo data, and deletion confirmation.

Not claimed as implemented: direct client invitation flows, file uploads, threaded comments, payments, or real-time collaboration.
