import type { ReactNode } from 'react';
import { Navigate } from 'react-router';
import { AuthLoadingScreen } from './AuthLoadingScreen';
import { useAuth } from './useAuth';

type PublicOnlyRouteProps = {
  children: ReactNode;
};

export function PublicOnlyRoute({ children }: PublicOnlyRouteProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <AuthLoadingScreen />;
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}