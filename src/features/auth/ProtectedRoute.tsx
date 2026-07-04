import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { AuthLoadingScreen } from './AuthLoadingScreen';
import { useAuth } from './useAuth';
type ProtectedRouteProps = {
  children: ReactNode;
};

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <AuthLoadingScreen />;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}