import type { FormEvent } from 'react';
import { useState } from 'react';
import { ArrowRight, CheckCircle2, Mail, UserRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Button } from '../components/ui/Button';
import { PasswordInput } from '../components/ui/PasswordInput';
import { StatusAlert } from '../components/ui/StatusAlert';
import { TextInput } from '../components/ui/TextInput';
import { useAuth } from '../features/auth/useAuth';

type SignUpErrors = {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  terms?: string;
};

type Notice = {
  variant: 'success' | 'error';
  message: string;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateSignUp(
  fullName: string,
  email: string,
  password: string,
  confirmPassword: string,
  hasAcceptedTerms: boolean,
): SignUpErrors {
  const errors: SignUpErrors = {};

  if (fullName.trim().length < 2) {
    errors.fullName = 'Enter your full name.';
  }

  if (!email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!emailPattern.test(email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (password.length < 8) {
    errors.password = 'Use at least 8 characters.';
  } else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    errors.password = 'Include at least one letter and one number.';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Confirm your password.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (!hasAcceptedTerms) {
    errors.terms = 'You must accept the terms to continue.';
  }

  return errors;
}

export function SignUpPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [hasAcceptedTerms, setHasAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<SignUpErrors>({});
  const [notice, setNotice] = useState<Notice | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

    const nextErrors = validateSignUp(
      fullName,
      email,
      password,
      confirmPassword,
      hasAcceptedTerms,
    );

    setErrors(nextErrors);
    setNotice(null);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    const result = await signUp({
      fullName: fullName.trim(),
      email: email.trim(),
      password,
    });

    setIsSubmitting(false);

    if (result.error) {
      setNotice({
        variant: 'error',
        message: result.error,
      });
      return;
    }

    if (result.requiresEmailConfirmation) {
      setPassword('');
      setConfirmPassword('');

      setNotice({
        variant: 'success',
        message: `We sent a confirmation link to ${email.trim()}. Open the email to activate your account, then sign in.`,
      });
      return;
    }

    navigate('/dashboard', { replace: true });
  }

  return (
    <AuthLayout>
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">
          Create your workspace
        </p>

        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
          Start using StudioFlow
        </h2>

        <p className="mt-3 leading-7 text-slate-600">
          Set up your account first. Your agency workspace comes next.
        </p>
      </div>

      <form className="mt-9 space-y-5" onSubmit={handleSubmit} noValidate>
        {notice ? (
          <StatusAlert variant={notice.variant}>{notice.message}</StatusAlert>
        ) : null}

        <TextInput
          id="signup-full-name"
          name="fullName"
          type="text"
          label="Full name"
          placeholder="Zain Jabbar"
          autoComplete="name"
          icon={UserRound}
          value={fullName}
          error={errors.fullName}
          onChange={(event) => {
            setFullName(event.target.value);
            setErrors((currentErrors) => ({
              ...currentErrors,
              fullName: undefined,
            }));
          }}
        />

        <TextInput
          id="signup-email"
          name="email"
          type="email"
          label="Work email"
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

        <PasswordInput
          id="signup-password"
          name="password"
          label="Create password"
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
          id="signup-confirm-password"
          name="confirmPassword"
          label="Confirm password"
          placeholder="Repeat your password"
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

        <div>
          <label className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-slate-600">
            <input
              type="checkbox"
              checked={hasAcceptedTerms}
              onChange={(event) => {
                setHasAcceptedTerms(event.target.checked);
                setErrors((currentErrors) => ({
                  ...currentErrors,
                  terms: undefined,
                }));
              }}
              className="mt-1 size-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />

            <span>
              I agree to StudioFlow's Terms of Service and Privacy Policy.
            </span>
          </label>

          {errors.terms ? (
            <p className="mt-1.5 text-xs font-medium text-red-600">
              {errors.terms}
            </p>
          ) : null}
        </div>

        <Button type="submit" size="lg" fullWidth isLoading={isSubmitting}>
          Create account
          <ArrowRight className="size-4" />
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-brand-600 transition hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}