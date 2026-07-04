import type { FormEvent } from 'react';
import { useState } from 'react';
import { ArrowRight, CheckCircle2, KeyRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Button } from '../components/ui/Button';
import { PasswordInput } from '../components/ui/PasswordInput';
import { StatusAlert } from '../components/ui/StatusAlert';
import { useAuth } from '../features/auth/useAuth';
type ResetPasswordErrors = {
  password?: string;
  confirmPassword?: string;
};

type Notice = {
  variant: 'error';
  message: string;
};

function validateNewPassword(
  password: string,
  confirmPassword: string,
): ResetPasswordErrors {
  const errors: ResetPasswordErrors = {};

  if (password.length < 8) {
    errors.password = 'Use at least 8 characters.';
  } else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    errors.password = 'Include at least one letter and one number.';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Confirm your new password.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

export function ResetPasswordPage() {
  const { user, isLoading, updatePassword } = useAuth();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<ResetPasswordErrors>({});
  const [notice, setNotice] = useState<Notice | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  const passwordRequirements = [
    {
      label: 'At least 8 characters',
      passed: password.length >= 8,
    },
    {
      label: 'One letter and one number',
      passed: /[A-Za-z]/.test(password) && /\d/.test(password),
    },
  ];

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validateNewPassword(password, confirmPassword);
    setErrors(nextErrors);
    setNotice(null);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    const result = await updatePassword(password);

    setIsSubmitting(false);

    if (result.error) {
      setNotice({
        variant: 'error',
        message: result.error,
      });
      return;
    }

    setPassword('');
    setConfirmPassword('');
    setIsComplete(true);
  }

  if (isLoading) {
    return (
      <AuthLayout>
        <p className="text-sm font-medium text-slate-600">
          Verifying your password reset link...
        </p>
      </AuthLayout>
    );
  }

  if (!user) {
    return (
      <AuthLayout>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">
          Reset link unavailable
        </p>

        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
          This link is invalid or has expired.
        </h2>

        <p className="mt-3 leading-7 text-slate-600">
          Request a new password reset email, then open the most recent link.
        </p>

        <Link
          to="/forgot-password"
          className="mt-8 inline-flex text-sm font-semibold text-brand-600 transition hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          Request a new reset link
        </Link>
      </AuthLayout>
    );
  }

  if (isComplete) {
    return (
      <AuthLayout>
        <div className="grid size-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="size-6" />
        </div>

        <p className="mt-8 text-sm font-semibold uppercase tracking-[0.18em] text-emerald-600">
          Password updated
        </p>

        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
          Your account is secure again.
        </h2>

        <p className="mt-3 leading-7 text-slate-600">
          Your new password is active. Continue to your StudioFlow workspace.
        </p>

        <Button
          type="button"
          size="lg"
          className="mt-8"
          onClick={() => navigate('/dashboard', { replace: true })}
        >
          Continue to dashboard
          <ArrowRight className="size-4" />
        </Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
        <KeyRound className="size-6" />
      </div>

      <p className="mt-8 text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">
        Choose a new password
      </p>

      <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
        Create a secure new password
      </h2>

      <p className="mt-3 leading-7 text-slate-600">
        Choose a password you do not reuse on another website.
      </p>

      <form className="mt-9 space-y-5" onSubmit={handleSubmit} noValidate>
        {notice ? (
          <StatusAlert variant={notice.variant}>{notice.message}</StatusAlert>
        ) : null}

        <PasswordInput
          id="reset-password"
          name="password"
          label="New password"
          placeholder="Create a secure password"
          autoComplete="new-password"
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

        <ul className="space-y-2 text-xs text-slate-500">
          {passwordRequirements.map((requirement) => (
            <li key={requirement.label} className="flex items-center gap-2">
              <CheckCircle2
                className={
                  requirement.passed
                    ? 'size-4 text-emerald-500'
                    : 'size-4 text-slate-300'
                }
              />
              {requirement.label}
            </li>
          ))}
        </ul>

        <PasswordInput
          id="reset-confirm-password"
          name="confirmPassword"
          label="Confirm new password"
          placeholder="Repeat your new password"
          autoComplete="new-password"
          value={confirmPassword}
          error={errors.confirmPassword}
          onChange={(event) => {
            setConfirmPassword(event.target.value);
            setErrors((currentErrors) => ({
              ...currentErrors,
              confirmPassword: undefined,
            }));
          }}
        />

        <Button type="submit" size="lg" fullWidth isLoading={isSubmitting}>
          Update password
          <ArrowRight className="size-4" />
        </Button>
      </form>
    </AuthLayout>
  );
}