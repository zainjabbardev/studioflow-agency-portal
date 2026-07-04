# StudioFlow Final Release Notes

## Final additions

- Added confirmation-based delete flows for clients, projects, tasks, and deliverables.
- Deleting a project clearly warns that all linked tasks and deliverables will be permanently removed by database cascade rules.
- Deleting a client clearly warns that linked projects will remain but become internal/unlinked.
- Added `DEPLOY_VERCEL.md` with GitHub, Vercel, Supabase Auth URL configuration, and production smoke-test instructions.
- Added a validated `vercel.json` with Vite `dist` output and SPA rewrites for direct React Router routes.
- Updated `README.md` and `PROJECT_STATUS.md` for final release use.

## Verification performed

```text
npm ci
npm run check
```

Both completed successfully in the final source workspace.

## Copying this release

This ZIP intentionally excludes `node_modules`, `dist`, and `.env.local`.

1. Replace your current source files with this release.
2. Preserve your existing `.env.local`.
3. Run `npm ci` and `npm run check`.
4. Deploy using `DEPLOY_VERCEL.md`.
