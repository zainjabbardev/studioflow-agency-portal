import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { supabase } from '../../lib/supabase';
import type {
  Client,
  ClientStatus,
  Deliverable,
  DeliverableStatus,
  Project,
  ProjectStatus,
  Task,
  TaskStatus,
  WorkspaceData,
} from '../../types/studioflow';
import { useAuth } from '../auth/useAuth';
import { useWorkspace } from '../workspace/useWorkspace';
import {
  CoreDataContext,
  type CoreDataContextValue,
  type CreateClientInput,
  type CreateDeliverableInput,
  type CreateProjectInput,
  type CreateTaskInput,
  type DataActionResult,
  type DemoSeedResult,
} from './core-data-context';

type CoreDataProviderProps = {
  children: ReactNode;
};

type DemoSeedPayload = {
  created?: boolean;
  message?: string;
};

const emptyWorkspaceData: WorkspaceData = {
  clients: [],
  projects: [],
  tasks: [],
  deliverables: [],
};

function getFriendlyDataMessage(message: string) {
  const normalizedMessage = message.toLowerCase();

  if (normalizedMessage.includes('row-level security')) {
    return 'You do not have permission to change this workspace data.';
  }

  if (normalizedMessage.includes('foreign key')) {
    return 'The linked record is no longer available. Refresh the page and try again.';
  }

  if (normalizedMessage.includes('duplicate key')) {
    return 'A record with these details already exists.';
  }

  if (
    normalizedMessage.includes('seed_portfolio_demo_data') ||
    normalizedMessage.includes('could not find the function')
  ) {
    return 'Portfolio demo mode is not installed yet. Run supabase/phase_6_portfolio_release.sql, then refresh the page.';
  }

  return 'StudioFlow could not save that change. Refresh the page and try again.';
}

async function fetchWorkspaceData(
  organizationId: string,
): Promise<WorkspaceData> {
  const [clientsResult, projectsResult, tasksResult, deliverablesResult] =
    await Promise.all([
      supabase
        .from('clients')
        .select(
          'id, organization_id, name, contact_name, email, phone, status, notes, created_by, created_at, updated_at',
        )
        .eq('organization_id', organizationId)
        .order('created_at', { ascending: false }),

      supabase
        .from('projects')
        .select(
          'id, organization_id, client_id, name, description, status, priority, due_date, created_by, created_at, updated_at',
        )
        .eq('organization_id', organizationId)
        .order('created_at', { ascending: false }),

      supabase
        .from('tasks')
        .select(
          'id, organization_id, project_id, title, description, status, priority, due_date, created_by, created_at, updated_at',
        )
        .eq('organization_id', organizationId)
        .order('created_at', { ascending: false }),

      supabase
        .from('deliverables')
        .select(
          'id, organization_id, project_id, title, description, status, due_date, created_by, created_at, updated_at',
        )
        .eq('organization_id', organizationId)
        .order('created_at', { ascending: false }),
    ]);

  const results = [clientsResult, projectsResult, tasksResult, deliverablesResult];

  const failedResult = results.find((result) => result.error);

  if (failedResult?.error) {
    throw new Error(getFriendlyDataMessage(failedResult.error.message));
  }

  return {
    clients: (clientsResult.data ?? []) as Client[],
    projects: (projectsResult.data ?? []) as Project[],
    tasks: (tasksResult.data ?? []) as Task[],
    deliverables: (deliverablesResult.data ?? []) as Deliverable[],
  };
}

export function CoreDataProvider({ children }: CoreDataProviderProps) {
  const { user } = useAuth();
  const { activeOrganization } = useWorkspace();

  const organizationId = activeOrganization?.id ?? null;
  const userId = user?.id ?? null;

  const [data, setData] = useState<WorkspaceData>(emptyWorkspaceData);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshData = useCallback(async () => {
    if (!organizationId) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const snapshot = await fetchWorkspaceData(organizationId);
      setData(snapshot);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : 'StudioFlow could not load workspace data.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [organizationId]);

  useEffect(() => {
    if (!organizationId) {
      return;
    }

    const workspaceId = organizationId;
    let isCancelled = false;

    async function loadInitialWorkspaceData() {
      try {
        const snapshot = await fetchWorkspaceData(workspaceId);

        if (isCancelled) {
          return;
        }

        setData(snapshot);
        setError(null);
      } catch (caughtError) {
        if (isCancelled) {
          return;
        }

        setError(
          caughtError instanceof Error
            ? caughtError.message
            : 'StudioFlow could not load workspace data.',
        );
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadInitialWorkspaceData();

    return () => {
      isCancelled = true;
    };
  }, [organizationId]);

  const seedPortfolioDemoData = useCallback(
    async (): Promise<DemoSeedResult> => {
      if (!organizationId) {
        return {
          error: 'Your workspace session is unavailable. Refresh and try again.',
        };
      }

      const { data: seedData, error: seedError } = await supabase.rpc(
        'seed_portfolio_demo_data',
        {
          target_organization_id: organizationId,
        },
      );

      if (seedError) {
        return { error: getFriendlyDataMessage(seedError.message) };
      }

      const payload = (seedData ?? {}) as DemoSeedPayload;

      if (!payload.created) {
        return {
          error: payload.message ?? 'StudioFlow could not add the sample workspace data.',
          created: false,
        };
      }

      await refreshData();

      return {
        error: null,
        created: true,
        message: payload.message ?? 'Portfolio demo data is ready.',
      };
    },
    [organizationId, refreshData],
  );

  const createClient = useCallback(
    async (input: CreateClientInput): Promise<DataActionResult> => {
      if (!organizationId || !userId) {
        return { error: 'Your workspace session is unavailable. Refresh and try again.' };
      }

      const { data: createdClient, error: insertError } = await supabase
        .from('clients')
        .insert({
          organization_id: organizationId,
          name: input.name.trim(),
          contact_name: input.contactName.trim() || null,
          email: input.email.trim() || null,
          phone: input.phone.trim() || null,
          status: input.status,
          notes: input.notes.trim() || null,
          created_by: userId,
        })
        .select(
          'id, organization_id, name, contact_name, email, phone, status, notes, created_by, created_at, updated_at',
        )
        .single();

      if (insertError) {
        return { error: getFriendlyDataMessage(insertError.message) };
      }

      setData((currentData) => ({
        ...currentData,
        clients: [createdClient as Client, ...currentData.clients],
      }));

      return { error: null };
    },
    [organizationId, userId],
  );

  const createProject = useCallback(
    async (input: CreateProjectInput): Promise<DataActionResult> => {
      if (!organizationId || !userId) {
        return { error: 'Your workspace session is unavailable. Refresh and try again.' };
      }

      const { data: createdProject, error: insertError } = await supabase
        .from('projects')
        .insert({
          organization_id: organizationId,
          client_id: input.clientId || null,
          name: input.name.trim(),
          description: input.description.trim() || null,
          status: 'planning',
          priority: input.priority,
          due_date: input.dueDate || null,
          created_by: userId,
        })
        .select(
          'id, organization_id, client_id, name, description, status, priority, due_date, created_by, created_at, updated_at',
        )
        .single();

      if (insertError) {
        return { error: getFriendlyDataMessage(insertError.message) };
      }

      setData((currentData) => ({
        ...currentData,
        projects: [createdProject as Project, ...currentData.projects],
      }));

      return { error: null };
    },
    [organizationId, userId],
  );

  const createTask = useCallback(
    async (input: CreateTaskInput): Promise<DataActionResult> => {
      if (!organizationId || !userId) {
        return { error: 'Your workspace session is unavailable. Refresh and try again.' };
      }

      const { data: createdTask, error: insertError } = await supabase
        .from('tasks')
        .insert({
          organization_id: organizationId,
          project_id: input.projectId,
          title: input.title.trim(),
          description: input.description.trim() || null,
          status: 'todo',
          priority: input.priority,
          due_date: input.dueDate || null,
          created_by: userId,
        })
        .select(
          'id, organization_id, project_id, title, description, status, priority, due_date, created_by, created_at, updated_at',
        )
        .single();

      if (insertError) {
        return { error: getFriendlyDataMessage(insertError.message) };
      }

      setData((currentData) => ({
        ...currentData,
        tasks: [createdTask as Task, ...currentData.tasks],
      }));

      return { error: null };
    },
    [organizationId, userId],
  );

  const createDeliverable = useCallback(
    async (input: CreateDeliverableInput): Promise<DataActionResult> => {
      if (!organizationId || !userId) {
        return { error: 'Your workspace session is unavailable. Refresh and try again.' };
      }

      const { data: createdDeliverable, error: insertError } = await supabase
        .from('deliverables')
        .insert({
          organization_id: organizationId,
          project_id: input.projectId,
          title: input.title.trim(),
          description: input.description.trim() || null,
          status: 'draft',
          due_date: input.dueDate || null,
          created_by: userId,
        })
        .select(
          'id, organization_id, project_id, title, description, status, due_date, created_by, created_at, updated_at',
        )
        .single();

      if (insertError) {
        return { error: getFriendlyDataMessage(insertError.message) };
      }

      setData((currentData) => ({
        ...currentData,
        deliverables: [
          createdDeliverable as Deliverable,
          ...currentData.deliverables,
        ],
      }));

      return { error: null };
    },
    [organizationId, userId],
  );

  const updateClientStatus = useCallback(
    async (
      clientId: string,
      status: ClientStatus,
    ): Promise<DataActionResult> => {
      if (!organizationId) {
        return { error: 'Your workspace session is unavailable. Refresh and try again.' };
      }

      const { data: updatedClient, error: updateError } = await supabase
        .from('clients')
        .update({ status })
        .eq('id', clientId)
        .eq('organization_id', organizationId)
        .select(
          'id, organization_id, name, contact_name, email, phone, status, notes, created_by, created_at, updated_at',
        )
        .single();

      if (updateError) {
        return { error: getFriendlyDataMessage(updateError.message) };
      }

      setData((currentData) => ({
        ...currentData,
        clients: currentData.clients.map((client) =>
          client.id === clientId ? (updatedClient as Client) : client,
        ),
      }));

      return { error: null };
    },
    [organizationId],
  );

  const updateProjectStatus = useCallback(
    async (
      projectId: string,
      status: ProjectStatus,
    ): Promise<DataActionResult> => {
      if (!organizationId) {
        return { error: 'Your workspace session is unavailable. Refresh and try again.' };
      }

      const { data: updatedProject, error: updateError } = await supabase
        .from('projects')
        .update({ status })
        .eq('id', projectId)
        .eq('organization_id', organizationId)
        .select(
          'id, organization_id, client_id, name, description, status, priority, due_date, created_by, created_at, updated_at',
        )
        .single();

      if (updateError) {
        return { error: getFriendlyDataMessage(updateError.message) };
      }

      setData((currentData) => ({
        ...currentData,
        projects: currentData.projects.map((project) =>
          project.id === projectId ? (updatedProject as Project) : project,
        ),
      }));

      return { error: null };
    },
    [organizationId],
  );

  const updateTaskStatus = useCallback(
    async (taskId: string, status: TaskStatus): Promise<DataActionResult> => {
      if (!organizationId) {
        return { error: 'Your workspace session is unavailable. Refresh and try again.' };
      }

      const { data: updatedTask, error: updateError } = await supabase
        .from('tasks')
        .update({ status })
        .eq('id', taskId)
        .eq('organization_id', organizationId)
        .select(
          'id, organization_id, project_id, title, description, status, priority, due_date, created_by, created_at, updated_at',
        )
        .single();

      if (updateError) {
        return { error: getFriendlyDataMessage(updateError.message) };
      }

      setData((currentData) => ({
        ...currentData,
        tasks: currentData.tasks.map((task) =>
          task.id === taskId ? (updatedTask as Task) : task,
        ),
      }));

      return { error: null };
    },
    [organizationId],
  );

  const updateDeliverableStatus = useCallback(
    async (
      deliverableId: string,
      status: DeliverableStatus,
    ): Promise<DataActionResult> => {
      if (!organizationId) {
        return { error: 'Your workspace session is unavailable. Refresh and try again.' };
      }

      const { data: updatedDeliverable, error: updateError } = await supabase
        .from('deliverables')
        .update({ status })
        .eq('id', deliverableId)
        .eq('organization_id', organizationId)
        .select(
          'id, organization_id, project_id, title, description, status, due_date, created_by, created_at, updated_at',
        )
        .single();

      if (updateError) {
        return { error: getFriendlyDataMessage(updateError.message) };
      }

      setData((currentData) => ({
        ...currentData,
        deliverables: currentData.deliverables.map((deliverable) =>
          deliverable.id === deliverableId
            ? (updatedDeliverable as Deliverable)
            : deliverable,
        ),
      }));

      return { error: null };
    },
    [organizationId],
  );

  const deleteClient = useCallback(
    async (clientId: string): Promise<DataActionResult> => {
      if (!organizationId) {
        return { error: 'Your workspace session is unavailable. Refresh and try again.' };
      }

      const { error: deleteError } = await supabase
        .from('clients')
        .delete()
        .eq('id', clientId)
        .eq('organization_id', organizationId);

      if (deleteError) {
        return { error: getFriendlyDataMessage(deleteError.message) };
      }

      setData((currentData) => ({
        ...currentData,
        clients: currentData.clients.filter((client) => client.id !== clientId),
        projects: currentData.projects.map((project) =>
          project.client_id === clientId
            ? { ...project, client_id: null }
            : project,
        ),
      }));

      return { error: null };
    },
    [organizationId],
  );

  const deleteProject = useCallback(
    async (projectId: string): Promise<DataActionResult> => {
      if (!organizationId) {
        return { error: 'Your workspace session is unavailable. Refresh and try again.' };
      }

      const { error: deleteError } = await supabase
        .from('projects')
        .delete()
        .eq('id', projectId)
        .eq('organization_id', organizationId);

      if (deleteError) {
        return { error: getFriendlyDataMessage(deleteError.message) };
      }

      setData((currentData) => ({
        ...currentData,
        projects: currentData.projects.filter((project) => project.id !== projectId),
        tasks: currentData.tasks.filter((task) => task.project_id !== projectId),
        deliverables: currentData.deliverables.filter(
          (deliverable) => deliverable.project_id !== projectId,
        ),
      }));

      return { error: null };
    },
    [organizationId],
  );

  const deleteTask = useCallback(
    async (taskId: string): Promise<DataActionResult> => {
      if (!organizationId) {
        return { error: 'Your workspace session is unavailable. Refresh and try again.' };
      }

      const { error: deleteError } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId)
        .eq('organization_id', organizationId);

      if (deleteError) {
        return { error: getFriendlyDataMessage(deleteError.message) };
      }

      setData((currentData) => ({
        ...currentData,
        tasks: currentData.tasks.filter((task) => task.id !== taskId),
      }));

      return { error: null };
    },
    [organizationId],
  );

  const deleteDeliverable = useCallback(
    async (deliverableId: string): Promise<DataActionResult> => {
      if (!organizationId) {
        return { error: 'Your workspace session is unavailable. Refresh and try again.' };
      }

      const { error: deleteError } = await supabase
        .from('deliverables')
        .delete()
        .eq('id', deliverableId)
        .eq('organization_id', organizationId);

      if (deleteError) {
        return { error: getFriendlyDataMessage(deleteError.message) };
      }

      setData((currentData) => ({
        ...currentData,
        deliverables: currentData.deliverables.filter(
          (deliverable) => deliverable.id !== deliverableId,
        ),
      }));

      return { error: null };
    },
    [organizationId],
  );

  const value = useMemo<CoreDataContextValue>(
    () => ({
      ...data,
      isLoading,
      error,
      refreshData,
      seedPortfolioDemoData,
      createClient,
      createProject,
      createTask,
      createDeliverable,
      updateClientStatus,
      updateProjectStatus,
      updateTaskStatus,
      updateDeliverableStatus,
      deleteClient,
      deleteProject,
      deleteTask,
      deleteDeliverable,
    }),
    [
      data,
      isLoading,
      error,
      refreshData,
      seedPortfolioDemoData,
      createClient,
      createProject,
      createTask,
      createDeliverable,
      updateClientStatus,
      updateProjectStatus,
      updateTaskStatus,
      updateDeliverableStatus,
      deleteClient,
      deleteProject,
      deleteTask,
      deleteDeliverable,
    ],
  );

  return (
    <CoreDataContext.Provider value={value}>
      {children}
    </CoreDataContext.Provider>
  );
}
