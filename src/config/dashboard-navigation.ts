import type { LucideIcon } from 'lucide-react';
import {
  FileCheck2,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  Settings,
  UsersRound,
} from 'lucide-react';

export type DashboardNavigationItem = {
  label: string;
  to: string;
  icon: LucideIcon;
  end: boolean;
};

export type DashboardRouteMeta = {
  title: string;
  description: string;
};

export const dashboardNavigation: DashboardNavigationItem[] = [
  {
    label: 'Overview',
    to: '/dashboard',
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: 'Projects',
    to: '/projects',
    icon: FolderKanban,
    end: false,
  },
  {
    label: 'Clients',
    to: '/clients',
    icon: UsersRound,
    end: false,
  },
  {
    label: 'Tasks',
    to: '/tasks',
    icon: ListTodo,
    end: false,
  },
  {
    label: 'Deliverables',
    to: '/deliverables',
    icon: FileCheck2,
    end: false,
  },
];

export const dashboardRouteMeta: Record<string, DashboardRouteMeta> = {
  '/dashboard': {
    title: 'Overview',
    description: 'A clear view of your agency workspace.',
  },
  '/projects': {
    title: 'Projects',
    description: 'Plan, track, and deliver client work.',
  },
  '/clients': {
    title: 'Clients',
    description: 'Keep every client relationship organized.',
  },
  '/tasks': {
    title: 'Tasks',
    description: 'Turn project work into clear next actions.',
  },
  '/deliverables': {
    title: 'Deliverables',
    description: 'Share work, collect feedback, and record approvals.',
  },
  '/settings': {
    title: 'Settings',
    description: 'Review your workspace and account details.',
  },
};

export const settingsNavigationItem: DashboardNavigationItem = {
  label: 'Settings',
  to: '/settings',
  icon: Settings,
  end: false,
};
