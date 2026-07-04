import { lazy, Suspense } from 'react';
import { LoaderCircle } from 'lucide-react';
import { Navigate, Route, Routes } from 'react-router';
import { PublicOnlyRoute } from './features/auth/PublicOnlyRoute';
import { ProtectedRoute } from './features/auth/ProtectedRoute';
import { OnboardingOnlyRoute } from './features/workspace/OnboardingOnlyRoute';
import { WorkspaceLayoutRoute } from './features/workspace/WorkspaceLayoutRoute';

const LandingPage = lazy(() =>
  import('./pages/LandingPage').then((module) => ({
    default: module.LandingPage,
  })),
);
const ClientsPage = lazy(() =>
  import('./pages/ClientsPage').then((module) => ({
    default: module.ClientsPage,
  })),
);
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((module) => ({
    default: module.DashboardPage,
  })),
);
const DeliverablesPage = lazy(() =>
  import('./pages/DeliverablesPage').then((module) => ({
    default: module.DeliverablesPage,
  })),
);
const ForgotPasswordPage = lazy(() =>
  import('./pages/ForgotPasswordPage').then((module) => ({
    default: module.ForgotPasswordPage,
  })),
);
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((module) => ({
    default: module.LoginPage,
  })),
);
const OnboardingPage = lazy(() =>
  import('./pages/OnboardingPage').then((module) => ({
    default: module.OnboardingPage,
  })),
);
const ProjectsPage = lazy(() =>
  import('./pages/ProjectsPage').then((module) => ({
    default: module.ProjectsPage,
  })),
);
const ResetPasswordPage = lazy(() =>
  import('./pages/ResetPasswordPage').then((module) => ({
    default: module.ResetPasswordPage,
  })),
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((module) => ({
    default: module.SettingsPage,
  })),
);
const SignUpPage = lazy(() =>
  import('./pages/SignUpPage').then((module) => ({
    default: module.SignUpPage,
  })),
);
const TasksPage = lazy(() =>
  import('./pages/TasksPage').then((module) => ({
    default: module.TasksPage,
  })),
);

function RouteLoadingScreen() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 p-6">
      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-medium text-slate-600 shadow-lg shadow-slate-200/60">
        <LoaderCircle className="size-5 animate-spin text-brand-600" />
        Loading StudioFlow...
      </div>
    </main>
  );
}

function App() {
  return (
    <Suspense fallback={<RouteLoadingScreen />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <LoginPage />
            </PublicOnlyRoute>
          }
        />

        <Route
          path="/signup"
          element={
            <PublicOnlyRoute>
              <SignUpPage />
            </PublicOnlyRoute>
          }
        />

        <Route
          path="/forgot-password"
          element={
            <PublicOnlyRoute>
              <ForgotPasswordPage />
            </PublicOnlyRoute>
          }
        />

        <Route path="/reset-password" element={<ResetPasswordPage />} />

        <Route
          path="/onboarding"
          element={
            <ProtectedRoute>
              <OnboardingOnlyRoute>
                <OnboardingPage />
              </OnboardingOnlyRoute>
            </ProtectedRoute>
          }
        />

        <Route element={<WorkspaceLayoutRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/clients" element={<ClientsPage />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/deliverables" element={<DeliverablesPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
