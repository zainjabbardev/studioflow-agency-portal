import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { supabase } from '../../lib/supabase';
import type {
  Organization,
  OrganizationRole,
  Profile,
} from '../../types/studioflow';
import { useAuth } from '../auth/useAuth';
import {
  WorkspaceContext,
  type WorkspaceContextValue,
} from './workspace-context';

type WorkspaceProviderProps = {
  children: ReactNode;
};

type MembershipQueryRow = {
  organization_id: string;
  role: OrganizationRole;
  organization: Organization | Organization[] | null;
};

type WorkspaceSnapshot = {
  profile: Profile | null;
  organizations: Organization[];
};

function getFriendlyDatabaseMessage(message: string) {
  const normalizedMessage = message.toLowerCase();

  if (normalizedMessage.includes('row-level security')) {
    return 'You do not have permission to access this workspace data.';
  }

  return 'StudioFlow could not load your workspace. Refresh the page and try again.';
}

async function fetchWorkspaceSnapshot(
  userId: string,
): Promise<WorkspaceSnapshot> {
  const [profileResult, membershipsResult] = await Promise.all([
    supabase
      .from('profiles')
      .select(
        'id, full_name, avatar_url, onboarding_completed_at, created_at, updated_at',
      )
      .eq('id', userId)
      .maybeSingle(),

    supabase
      .from('organization_members')
      .select(
        `
          organization_id,
          role,
          organization:organizations!organization_members_organization_id_fkey (
            id,
            name,
            slug,
            owner_id,
            created_at,
            updated_at
          )
        `,
      )
      .eq('user_id', userId)
      .order('created_at', { ascending: true }),
  ]);

  if (profileResult.error) {
    throw new Error(getFriendlyDatabaseMessage(profileResult.error.message));
  }

  if (membershipsResult.error) {
    throw new Error(
      getFriendlyDatabaseMessage(membershipsResult.error.message),
    );
  }

  const rows: MembershipQueryRow[] = membershipsResult.data ?? [];

  const organizations = rows.flatMap(({ organization }) => {
    if (Array.isArray(organization)) {
      return organization;
    }

    return organization ? [organization] : [];
  });

  return {
    profile: (profileResult.data as Profile | null) ?? null,
    organizations,
  };
}

export function WorkspaceProvider({
  children,
}: WorkspaceProviderProps) {
  const { user, isLoading: isAuthLoading } = useAuth();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshWorkspace = useCallback(async () => {
    if (!user) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const snapshot = await fetchWorkspaceSnapshot(user.id);

      setProfile(snapshot.profile);
      setOrganizations(snapshot.organizations);
    } catch (caughtError) {
      setProfile(null);
      setOrganizations([]);

      setError(
        caughtError instanceof Error
          ? caughtError.message
          : 'StudioFlow could not load your workspace.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
  if (isAuthLoading || !user) {
    return;
  }

  const userId = user.id;
  let isCancelled = false;

  async function loadWorkspaceForCurrentUser() {
    try {
      const snapshot = await fetchWorkspaceSnapshot(userId);

        if (isCancelled) {
          return;
        }

        setProfile(snapshot.profile);
        setOrganizations(snapshot.organizations);
        setError(null);
      } catch (caughtError) {
        if (isCancelled) {
          return;
        }

        setProfile(null);
        setOrganizations([]);

        setError(
          caughtError instanceof Error
            ? caughtError.message
            : 'StudioFlow could not load your workspace.',
        );
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadWorkspaceForCurrentUser();

    return () => {
      isCancelled = true;
    };
  }, [isAuthLoading, user]);

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      profile,
      organizations,
      activeOrganization: organizations[0] ?? null,
      isLoading,
      error,
      refreshWorkspace,
    }),
    [profile, organizations, isLoading, error, refreshWorkspace],
  );

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}