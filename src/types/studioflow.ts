export type OrganizationRole = 'owner' | 'admin' | 'member';

export type ClientStatus = 'lead' | 'active' | 'inactive';
export type ProjectStatus = 'planning' | 'active' | 'on_hold' | 'completed';
export type ProjectPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'todo' | 'in_progress' | 'completed';
export type DeliverableStatus =
  | 'draft'
  | 'in_review'
  | 'changes_requested'
  | 'approved';

export type Profile = {
  id: string;
  full_name: string;
  avatar_url: string | null;
  onboarding_completed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type Organization = {
  id: string;
  name: string;
  slug: string;
  owner_id: string;
  created_at: string;
  updated_at: string;
};

export type Client = {
  id: string;
  organization_id: string;
  name: string;
  contact_name: string | null;
  email: string | null;
  phone: string | null;
  status: ClientStatus;
  notes: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
};

export type Project = {
  id: string;
  organization_id: string;
  client_id: string | null;
  name: string;
  description: string | null;
  status: ProjectStatus;
  priority: ProjectPriority;
  due_date: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
};

export type Task = {
  id: string;
  organization_id: string;
  project_id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: ProjectPriority;
  due_date: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
};

export type Deliverable = {
  id: string;
  organization_id: string;
  project_id: string;
  title: string;
  description: string | null;
  status: DeliverableStatus;
  due_date: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
};

export type WorkspaceData = {
  clients: Client[];
  projects: Project[];
  tasks: Task[];
  deliverables: Deliverable[];
};

export type DashboardMetrics = {
  activeProjects: number;
  pendingFeedback: number;
  completedTasks: number;
  totalTasks: number;
};
