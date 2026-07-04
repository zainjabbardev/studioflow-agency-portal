import { Outlet } from 'react-router';
import { AppShell } from '../../components/layout/AppShell';
import { CoreDataProvider } from '../core-data/CoreDataProvider';
import { ProtectedRoute } from '../auth/ProtectedRoute';
import { WorkspaceRequiredRoute } from './WorkspaceRequiredRoute';

export function WorkspaceLayoutRoute() {
  return (
    <ProtectedRoute>
      <WorkspaceRequiredRoute>
        <CoreDataProvider>
          <AppShell>
            <Outlet />
          </AppShell>
        </CoreDataProvider>
      </WorkspaceRequiredRoute>
    </ProtectedRoute>
  );
}
