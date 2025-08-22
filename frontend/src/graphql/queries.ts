import { gql } from '@apollo/client';

// Organization Queries
export const GET_ORGANIZATIONS = gql`
  query GetOrganizations {
    organizations {
      id
      name
      slug
      contactEmail
      createdAt
      updatedAt
      isActive
    }
  }
`;

// Project Queries
export const GET_PROJECTS = gql`
  query GetProjects($organizationId: ID!) {
    projects(organizationId: $organizationId) {
      id
      name
      description
      status
      dueDate
      createdAt
      updatedAt
      createdByEmail
      taskCount
      completedTasks
      completionRate
      isOverdue
      organization {
        id
        name
        slug
      }
    }
  }
`;

export const GET_PROJECT = gql`
  query GetProject($id: ID!) {
    project(id: $id) {
      id
      name
      description
      status
      dueDate
      createdAt
      updatedAt
      createdByEmail
      taskCount
      completedTasks
      completionRate
      isOverdue
      organization {
        id
        name
        slug
      }
    }
  }
`;

// Task Queries
export const GET_TASKS = gql`
  query GetTasks($projectId: ID!) {
    tasks(projectId: $projectId) {
      id
      title
      description
      status
      priority
      assigneeEmail
      dueDate
      createdAt
      updatedAt
      createdByEmail
      estimatedHours
      isOverdue
      commentCount
      project {
        id
        name
      }
    }
  }
`;

export const GET_TASK = gql`
  query GetTask($id: ID!) {
    task(id: $id) {
      id
      title
      description
      status
      priority
      assigneeEmail
      dueDate
      createdAt
      updatedAt
      createdByEmail
      estimatedHours
      isOverdue
      commentCount
      comments {
        id
        content
        authorEmail
        createdAt
        updatedAt
        isEdited
      }
      project {
        id
        name
      }
    }
  }
`;

// Comment Queries
export const GET_TASK_COMMENTS = gql`
  query GetTaskComments($taskId: ID!) {
    taskComments(taskId: $taskId) {
      id
      content
      authorEmail
      createdAt
      updatedAt
      isEdited
      task {
        id
        title
      }
    }
  }
`;

// Statistics Queries
export const GET_PROJECT_STATS = gql`
  query GetProjectStats($organizationId: ID!) {
    projectStats(organizationId: $organizationId) {
      totalProjects
      activeProjects
      completedProjects
      totalTasks
      completedTasks
    }
  }
`;