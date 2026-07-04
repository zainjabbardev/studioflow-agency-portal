import type {
  ClientStatus,
  DeliverableStatus,
  ProjectPriority,
  ProjectStatus,
  TaskStatus,
} from '../types/studioflow';

export function formatStatus(value: string) {
  return value
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function getProjectStatusTone(status: ProjectStatus) {
  if (status === 'active') {
    return 'brand';
  }

  if (status === 'completed') {
    return 'success';
  }

  if (status === 'on_hold') {
    return 'warning';
  }

  return 'neutral';
}

export function getTaskStatusTone(status: TaskStatus) {
  if (status === 'completed') {
    return 'success';
  }

  if (status === 'in_progress') {
    return 'brand';
  }

  return 'neutral';
}

export function getDeliverableStatusTone(status: DeliverableStatus) {
  if (status === 'approved') {
    return 'success';
  }

  if (status === 'changes_requested') {
    return 'danger';
  }

  if (status === 'in_review') {
    return 'warning';
  }

  return 'neutral';
}

export function getClientStatusTone(status: ClientStatus) {
  if (status === 'active') {
    return 'success';
  }

  if (status === 'lead') {
    return 'brand';
  }

  return 'neutral';
}

export function getPriorityTone(priority: ProjectPriority) {
  if (priority === 'high') {
    return 'danger';
  }

  if (priority === 'medium') {
    return 'warning';
  }

  return 'neutral';
}
