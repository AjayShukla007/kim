export interface Organization {
  id: string;
  name: string;
  slug: string;
  contactEmail: string;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
  projectCount?: number;
  activeProjectCount?: number;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: 'ACTIVE' | 'COMPLETED' | 'ON_HOLD' | 'CANCELLED';
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
  createdByEmail: string;
  taskCount: number;
  completedTasks: number;
  completionRate?: number;
  isOverdue?: boolean;
  organization: Organization;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE' | 'BLOCKED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  assigneeEmail: string;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
  createdByEmail: string;
  estimatedHours?: number;
  isOverdue?: boolean;
  commentCount?: number;
  comments?: TaskComment[];
  project: Project;
}

export interface TaskComment {
  id: string;
  content: string;
  authorEmail: string;
  createdAt: string;
  updatedAt: string;
  isEdited: boolean;
  task: Task;
}

export interface ProjectStats {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  totalTasks: number;
  completedTasks: number;
}

// Form interfaces
export interface CreateOrganizationInput {
  name: string;
  contactEmail: string;
  slug?: string;
}

export interface UpdateOrganizationInput {
  id: string;
  name?: string;
  contactEmail?: string;
  slug?: string;
  isActive?: boolean;
}

export interface CreateProjectInput {
  name: string;
  description?: string;
  status?: Project['status'];
  dueDate?: string;
  organizationId: string;
  createdByEmail: string;
}

export interface UpdateProjectInput {
  id: string;
  name?: string;
  description?: string;
  status?: Project['status'];
  dueDate?: string;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  status?: Task['status'];
  priority?: Task['priority'];
  assigneeEmail?: string;
  dueDate?: string;
  estimatedHours?: number;
  projectId: string;
  createdByEmail: string;
}

export interface UpdateTaskInput {
  id: string;
  title?: string;
  description?: string;
  status?: Task['status'];
  priority?: Task['priority'];
  assigneeEmail?: string;
  dueDate?: string;
  estimatedHours?: number;
}

export interface CreateCommentInput {
  content: string;
  authorEmail: string;
  taskId: string;
}

export interface UpdateCommentInput {
  id: string;
  content: string;
}