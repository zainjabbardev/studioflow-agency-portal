import type { FormEvent } from 'react';
import { useState } from 'react';
import { ArrowLeft, Mail } from 'lucide-react';
import { Link } from 'react-router';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Button } from '../components/ui/Button';
import { StatusAlert } from '../components/ui/StatusAlert';
import { TextInput } from '../components/ui/TextInput';
import { useAuth } from '../features/auth/useAuth';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Notice = {
  variant: 'success' | 'error';
  message: string;
};

export function ForgotPasswordPage() {
  const { sendPasswordResetEmail } = useAuth();

  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [notice, setNotice] = useState<Notice | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(null);

    if (!email.trim()) {
      setError('Email address is required.');
      return;
    }

    if (!emailPattern.test(email)) {
      setError('Enter a valid email address.');
      return;
    }

    setError(undefined);
    setIsSubmitting(true);

    const result = await sendPasswordResetEmail(email.trim());

    setIsSubmitting(false);

    if (result.error) {
      setNotice({
        variant: 'error',
        message: result.error,
      });
      return;
    }

    setNotice({
      variant: 'success',
      message:
        'If an account exists for this email, a password reset link has been sent. Check your inbox and spam folder.',
    });
  }

  return (
    <AuthLayout>
      <div>
        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          <ArrowLeft className="size-4" />
          Back to sign in
        </Link>

        <p className="mt-8 text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">
          Password recovery
        </p>

        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
          Reset your password
        </h2>

        <p className="mt-3 leading-7 text-slate-600">
          Enter your account email and we will send a secure password reset
          link.
        </p>
      </div>

      <form className="mt-9 space-y-5" onSubmit={handleSubmit} noValidate>
        {notice ? (
          <StatusAlert variant={notice.variant}>{notice.message}</StatusAlert>
        ) : null}

        <TextInput
          id="forgot-password-email"
          name="email"
          type="email"
          label="Email address"
          placeholder="you@agency.com"
          autoComplete="email"
          icon={Mail}
          value={email}
          error={error}
          onChange={(event) => {
            setEmail(event.target.value);
            setError(undefined);
          }}
        />

        <Button type="submit" size="lg" fullWidth isLoading={isSubmitting}>
          Send reset link
        </Button>
      </form>
    </AuthLayout>
  );
}