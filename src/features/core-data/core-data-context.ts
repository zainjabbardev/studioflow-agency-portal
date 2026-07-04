import { createContext } from 'react';
import type {
  ClientStatus,
  DeliverableStatus,
  ProjectPriority,
  ProjectStatus,
  TaskStatus,
  WorkspaceData,
} from '../../types/studioflow';

export type DataActionResult = {
  error: string | null;
};

export type DemoSeedResult = DataActionResult & {
  created?: boolean;
  message?: string;
};

export type CreateClientInput = {
  name: string;
  contactName: string;
  email: string;
  phone: string;
  status: ClientStatus;
  notes: string;
};

export type CreateProjectInput = {
  name: string;
  clientId: string;
  description: string;
  priority: ProjectPriority;
  dueDate: string;
};

export type CreateTaskInput = {
  projectId: string;
  title: string;
  description: string;
  priority: ProjectPriority;
  dueDate: string;
};

export type CreateDeliverableInput = {
  projectId: string;
  title: string;
  description: string;
  dueDate: string;
};

export type CoreDataContextValue = WorkspaceData & {
  isLoading: boolean;
  error: string | null;
  refreshData: () => Promise<void>;
  seedPortfolioDemoData: () => Promise<DemoSeedResult>;
  createClient: (input: CreateClientInput) => Promise<DataActionResult>;
  createProject: (input: CreateProjectInput) => Promise<DataActionResult>;
  createTask: (input: CreateTaskInput) => Promise<DataActionResult>;
  createDeliverable: (
    input: CreateDeliverableInput,
  ) => Promise<DataActionResult>;
  updateClientStatus: (
    clientId: string,
    status: ClientStatus,
  ) => Promise<DataActionResult>;
  updateProjectStatus: (
    projectId: string,
    status: ProjectStatus,
  ) => Promise<DataActionResult>;
  updateTaskStatus: (
    taskId: string,
    status: TaskStatus,
  ) => Promise<DataActionResult>;
  updateDeliverableStatus: (
    deliverableId: string,
    status: DeliverableStatus,
  ) => Promise<DataActionResult>;
  deleteClient: (clientId: string) => Promise<DataActionResult>;
  deleteProject: (projectId: string) => Promise<DataActionResult>;
  deleteTask: (taskId: string) => Promise<DataActionResult>;
  deleteDeliverable: (deliverableId: string) => Promise<DataActionResult>;
};

export const CoreDataContext = createContext<CoreDataContextValue | undefined>(
  undefined,
);
