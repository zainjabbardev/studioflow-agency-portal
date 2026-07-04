import type { ReactNode } from 'react';
import { Navigate } from 'react-router';
import { AuthLoadingScreen } from '../auth/AuthLoadingScreen';
import { WorkspaceIssueScreen } from './WorkspaceIssueScreen';
import { useWorkspace } from './useWorkspace';

type OnboardingOnlyRouteProps = {
  children: ReactNode;
};

export function OnboardingOnlyRoute({
  children,
}: OnboardingOnlyRouteProps) {
  const { organizations, isLoading, error } = useWorkspace();

  if (isLoading) {
    return <AuthLoadingScreen />;
  }

  if (error) {
    return <WorkspaceIssueScreen message={error} />;
  }

  if (organizations.length > 0) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}