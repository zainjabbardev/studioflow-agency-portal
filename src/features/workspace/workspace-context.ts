import { createContext } from 'react';
import type { Organization, Profile } from '../../types/studioflow';

export type WorkspaceContextValue = {
  profile: Profile | null;
  organizations: Organization[];
  activeOrganization: Organization | null;
  isLoading: boolean;
  error: string | null;
  refreshWorkspace: () => Promise<void>;
};

export const WorkspaceContext = createContext<
  WorkspaceContextValue | undefined
>(undefined);