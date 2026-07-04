import type { FormEvent } from 'react';
import { useState } from 'react';
import { ArrowRight, Building2, Link2 } from 'lucide-react';
import { useNavigate } from 'react-router';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Button } from '../components/ui/Button';
import { StatusAlert } from '../components/ui/StatusAlert';
import { TextInput } from '../components/ui/TextInput';
import { useAuth } from '../features/auth/useAuth';
import { useWorkspace } from '../features/workspace/useWorkspace';
import { supabase } from '../lib/supabase';

type OnboardingErrors = {
  workspaceName?: string;
  workspaceSlug?: string;
};

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

function validateWorkspace(
  workspaceName: string,
  workspaceSlug: string,
): OnboardingErrors {
  const errors: OnboardingErrors = {};

  if (workspaceName.trim().length < 2) {
    errors.workspaceName = 'Use at least 2 characters.';
  }

  if (workspaceSlug.length < 3) {
    errors.workspaceSlug = 'Use at least 3 characters.';
  } else if (!slugPattern.test(workspaceSlug)) {
    errors.workspaceSlug =
      'Use lowercase letters, numbers, and single hyphens only.';
  }

  return errors;
}

function getFriendlyWorkspaceMessage(message: string) {
  const normalizedMessage = message.toLowerCase();

  if (
    normalizedMessage.includes('workspace url is already taken') ||
    normalizedMessage.includes('duplicate key')
  ) {
    return 'This workspace URL is already taken. Choose another one.';
  }

  return message;
}

export function OnboardingPage() {
  const { user } = useAuth();
  const { refreshWorkspace } = useWorkspace();
  const navigate = useNavigate();

  const [workspaceName, setWorkspaceName] = useState('');
  const [workspaceSlug, setWorkspaceSlug] = useState('');
  const [hasEditedSlug, setHasEditedSlug] = useState(false);
  const [errors, setErrors] = useState<OnboardingErrors>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const displayName =
    typeof user?.user_metadata.full_name === 'string'
      ? user.user_metadata.full_name
      : 'there';

  function handleWorkspaceNameChange(value: string) {
    setWorkspaceName(value);

    if (!hasEditedSlug) {
      setWorkspaceSlug(createSlug(value));
    }

    setErrors((currentErrors) => ({
      ...currentErrors,
      workspaceName: undefined,
      workspaceSlug: undefined,
    }));
  }

  function handleWorkspaceSlugChange(value: string) {
    setHasEditedSlug(true);
    setWorkspaceSlug(createSlug(value));

    setErrors((currentErrors) => ({
      ...currentErrors,
      workspaceSlug: undefined,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedName = workspaceName.trim();
    const normalizedSlug = workspaceSlug.trim();

    const nextErrors = validateWorkspace(normalizedName, normalizedSlug);

    setErrors(nextErrors);
    setNotice(null);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    const { error } = await supabase.rpc('create_organization_with_owner', {
      workspace_name: normalizedName,
      workspace_slug: normalizedSlug,
    });

    setIsSubmitting(false);

    if (error) {
      setNotice(getFriendlyWorkspaceMessage(error.message));
      return;
    }

    await refreshWorkspace();
    navigate('/dashboard', { replace: true });
  }

  return (
    <AuthLayout>
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">
          Workspace setup
        </p>

        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
          Build your agency workspace
        </h2>

        <p className="mt-3 leading-7 text-slate-600">
          Welcome, {displayName}. Give your agency a professional workspace
          name and URL.
        </p>
      </div>

      <form className="mt-9 space-y-5" onSubmit={handleSubmit} noValidate>
        {notice ? <StatusAlert variant="error">{notice}</StatusAlert> : null}

        <TextInput
          id="workspace-name"
          label="Agency or workspace name"
          name="workspaceName"
          placeholder="Zain Digital Studio"
          icon={Building2}
          value={workspaceName}
          error={errors.workspaceName}
          onChange={(event) => handleWorkspaceNameChange(event.target.value)}
        />

        <TextInput
          id="workspace-slug"
          label="Workspace URL"
          name="workspaceSlug"
          placeholder="zain-digital-studio"
          icon={Link2}
          value={workspaceSlug}
          error={errors.workspaceSlug}
          onChange={(event) => handleWorkspaceSlugChange(event.target.value)}
          hint={`studioflow.app/${workspaceSlug || 'your-workspace'}`}
        />

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-600">
          <p className="font-semibold text-slate-800">What happens next</p>
          <p className="mt-1">
            StudioFlow creates your agency workspace and adds you as its owner.
            You can invite team members later.
          </p>
        </div>

        <Button type="submit" size="lg" fullWidth isLoading={isSubmitting}>
          Create workspace
          <ArrowRight className="size-4" />
        </Button>
      </form>
    </AuthLayout>
  );
}