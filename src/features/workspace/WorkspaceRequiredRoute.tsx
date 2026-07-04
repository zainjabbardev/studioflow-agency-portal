import type { ReactNode } from 'react';
import { Navigate } from 'react-router';
import { AuthLoadingScreen } from '../auth/AuthLoadingScreen';
import { WorkspaceIssueScreen } from './WorkspaceIssueScreen';
import { useWorkspace } from './useWorkspace';

type WorkspaceRequiredRouteProps = {
  children: ReactNode;
};

export function WorkspaceRequiredRoute({
  children,
}: WorkspaceRequiredRouteProps) {
  const { organizations, isLoading, error } = useWorkspace();

  if (isLoading) {
    return <AuthLoadingScreen />;
  }

  if (error) {
    return <WorkspaceIssueScreen message={error} />;
  }

  if (organizations.length === 0) {
    return <Navigate to="/onboarding" replace />;
  }

  return children;
}