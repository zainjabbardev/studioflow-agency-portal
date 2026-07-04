# Deploy StudioFlow to Vercel

## Pre-deployment checks

Run this from the project root:

```bash
npm ci
npm run check
```

Do not continue until both linting and the production build pass.

## 1. Push StudioFlow to GitHub

Create an empty GitHub repository named `studioflow-agency-portal`, then run:

```bash
git init
git add .
git commit -m "feat: release StudioFlow agency operations platform"
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/studioflow-agency-portal.git
git push -u origin main
```

Before pushing, confirm `.env.local` is not staged:

```bash
git status
```

Never upload your Supabase secret/service-role key. This project uses only the browser-safe Publishable key.

## 2. Import the GitHub repository in Vercel

1. Sign in to Vercel with GitHub.
2. Select **Add New → Project**.
3. Import `studioflow-agency-portal`.
4. Keep the project root as the repository root.
5. Vercel should detect Vite. The included `vercel.json` explicitly publishes `dist` and rewrites direct React Router URLs back to `index.html`.

## 3. Add environment variables in Vercel

Open **Project → Settings → Environment Variables**. Add these two variables to **Production**, **Preview**, and **Development**:

```text
VITE_SUPABASE_URL = your Supabase project URL
VITE_SUPABASE_PUBLISHABLE_KEY = your Supabase publishable key
```

Use the exact values from local `.env.local`.

## 4. Deploy

Click **Deploy**. The production URL will look similar to:

```text
https://studioflow-agency-portal.vercel.app
```

## 5. Configure Supabase for the live URL

In Supabase, open **Authentication → URL Configuration**.

Set **Site URL** to your final production URL:

```text
https://studioflow-agency-portal.vercel.app
```

Add these Redirect URLs:

```text
http://localhost:5173/**
https://studioflow-agency-portal.vercel.app/**
```

The wildcard URL is necessary for account confirmation and password-recovery links to return to `/login` and `/reset-password` correctly.

## 6. Production smoke test

Use an incognito/private browser window and test:

1. Open the home page.
2. Create an account and confirm its email.
3. Create an agency workspace.
4. Create a client, project, task, and deliverable.
5. Change one status in each workflow.
6. Test every delete confirmation. Deleting a project should remove its related tasks and deliverables.
7. Refresh `/dashboard`.
8. Paste `/projects`, `/tasks`, and `/settings` directly into the address bar. They must load instead of showing a 404.
9. Request a password reset and complete it.
10. Sign out and verify `/dashboard` redirects to `/login`.

## Deployment notes

- Every GitHub push to `main` creates a new production deployment.
- Preview deployments use the same Vercel environment variables if they are enabled for Preview.
- When changing the production domain, update the Supabase Site URL and Redirect URLs first.
