import type { FormEvent } from 'react';
import { useState } from 'react';
import { ArrowRight, Mail } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Button } from '../components/ui/Button';
import { PasswordInput } from '../components/ui/PasswordInput';
import { StatusAlert } from '../components/ui/StatusAlert';
import { TextInput } from '../components/ui/TextInput';
import { useAuth } from '../features/auth/useAuth';

type LoginErrors = {
  email?: string;
  password?: string;
};

type Notice = {
  variant: 'error';
  message: string;
};

type LocationState = {
  from?: {
    pathname?: string;
  };
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateLogin(email: string, password: string): LoginErrors {
  const errors: LoginErrors = {};

  if (!email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!emailPattern.test(email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  }

  return errors;
}

export function LoginPage() {
  const { signInWithPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<LoginErrors>({});
  const [notice, setNotice] = useState<Notice | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const locationState = location.state as LocationState | null;
  const redirectPath = locationState?.from?.pathname ?? '/dashboard';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validateLogin(email, password);
    setErrors(nextErrors);
    setNotice(null);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    const result = await signInWithPassword(email.trim(), password);

    setIsSubmitting(false);

    if (result.error) {
      setNotice({
        variant: 'error',
        message: result.error,
      });
      return;
    }

    navigate(redirectPath, { replace: true });
  }

  return (
    <AuthLayout>
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">
          Welcome back
        </p>

        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
          Sign in to StudioFlow
        </h2>

        <p className="mt-3 leading-7 text-slate-600">
          Continue managing your projects, client feedback, and approvals.
        </p>
      </div>

      <form className="mt-9 space-y-5" onSubmit={handleSubmit} noValidate>
        {notice ? (
          <StatusAlert variant={notice.variant}>{notice.message}</StatusAlert>
        ) : null}

        <TextInput
          id="login-email"
          name="email"
          type="email"
          label="Email address"
          placeholder="you@agency.com"
          autoComplete="email"
          icon={Mail}
          value={email}
          error={errors.email}
          onChange={(event) => {
            setEmail(event.target.value);
            setErrors((currentErrors) => ({
              ...currentErrors,
              email: undefined,
            }));
          }}
        />

        <div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-semibold text-slate-800">
              Password
            </span>

            <Link
              to="/forgot-password"
              className="text-sm font-semibold text-brand-600 transition hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
            >
              Forgot password?
            </Link>
          </div>

          <div className="mt-2">
            <PasswordInput
              id="login-password"
              name="password"
              label="Password"
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              error={errors.password}
              onChange={(event) => {
                setPassword(event.target.value);
                setErrors((currentErrors) => ({
                  ...currentErrors,
                  password: undefined,
                }));
              }}
            />
          </div>
        </div>

        <Button type="submit" size="lg" fullWidth isLoading={isSubmitting}>
          Sign in to StudioFlow
          <ArrowRight className="size-4" />
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-slate-600">
        New to StudioFlow?{' '}
        <Link
          to="/signup"
          className="font-semibold text-brand-600 transition hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}