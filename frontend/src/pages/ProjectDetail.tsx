import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@apollo/client';
import { Users, CheckCircle, Clock, BarChart3, Target } from 'lucide-react';
import { GET_PROJECT, GET_TASKS, GET_PROJECT_STATS } from '../graphql/queries';
import { Task } from '../types';
import TaskCard from '../components/TaskCard';
import CreateTaskModal from '../components/CreateTaskModal';
import { ProjectDetailSkeleton } from '../components/Skeleton';
import useErrorHandler from '../hooks/useErrorHandler';
// Removed unused imports formatDate and getStatusColor
import ErrorMessage from '../components/ErrorMessage';

interface Organization {
  id: string;
  name: string;
  slug: string;
  contactEmail: string;
}

interface ProjectDetailProps {
  selectedOrganization: Organization | null;
}

const ProjectDetail: React.FC<ProjectDetailProps> = ({ selectedOrganization }) => {
  const { projectId } = useParams<{ projectId: string }>();
  const [isCreateTaskModalOpen, setIsCreateTaskModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'board'>('board');
  const { handleError } = useErrorHandler();

  const { data: projectData, loading: projectLoading, error: projectError } = useQuery(
    GET_PROJECT,
    {
      variables: { id: projectId },
      skip: !projectId,
      onError: (error) => handleError(error, 'loading project details')
    }
  );

  const { data: tasksData, loading: tasksLoading, error: tasksError, refetch: refetchTasks } = useQuery(
    GET_TASKS,
    {
      variables: { projectId },
      skip: !projectId
    }
  );

  const { data: statsData } = useQuery(
    GET_PROJECT_STATS,
    {
      variables: { organizationId: selectedOrganization?.id },
      skip: !selectedOrganization,
      onError: (error) => handleError(error, 'loading project statistics')
    }
  );

  const project = projectData?.project;
  const allTasks: Task[] = tasksData?.tasks || [];
  const stats = statsData?.projectStats;

  // Group tasks by status for kanban board
  const tasksByStatus = useMemo(() => {
    const groups = {
      TODO: allTasks.filter(task => task.status === 'TODO'),
      IN_PROGRESS: allTasks.filter(task => task.status === 'IN_PROGRESS'),
      DONE: allTasks.filter(task => task.status === 'DONE')
    };
    return groups;
  }, [allTasks]);

  // Calculate task statistics
  const taskStats = useMemo(() => {
    const total = allTasks.length;
    const todo = tasksByStatus.TODO.length;
    const inProgress = tasksByStatus.IN_PROGRESS.length;
    const done = tasksByStatus.DONE.length;
    const completionRate = total > 0 ? Math.round((done / total) * 100) : 0;
    
    return { total, todo, inProgress, done, completionRate };
  }, [allTasks, tasksByStatus]);

  const handleTaskCreated = () => {
    setIsCreateTaskModalOpen(false);
    refetchTasks();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-800';
      case 'COMPLETED':
        return 'bg-blue-100 text-blue-800';
      case 'ON_HOLD':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (projectLoading) {
    return <ProjectDetailSkeleton />;
  }

  if (projectError) {
    return <ErrorMessage message="Error loading project details. Please try again." />;
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900">Project not found</h3>
        <p className="mt-1 text-sm text-gray-500">The project you're looking for doesn't exist.</p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex" aria-label="Breadcrumb">
        <ol className="flex items-center space-x-4">
          <li>
            <Link to="/" className="text-gray-400 hover:text-gray-500 transition-colors">
              Dashboard
            </Link>
          </li>
          <li>
            <div className="flex items-center">
              <svg className="flex-shrink-0 h-5 w-5 text-gray-300" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
              <span className="ml-4 text-sm font-medium text-gray-500">{project.name}</span>
            </div>
          </li>
        </ol>
      </nav>

      {/* Project Header */}
      <div className="card">
        <div className="card-body">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                  <Target className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="page-title">{project.name}</h1>
                  <p className="page-subtitle">{project.description}</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <span className={`badge ${getStatusColor(project.status)}`}>
                {project.status.replace('_', ' ')}
              </span>
              <button
                onClick={() => setIsCreateTaskModalOpen(true)}
                className="btn-primary"
              >
                <svg className="-ml-1 mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Add Task
              </button>
            </div>
          </div>

          {/* Project Stats */}
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-4">
            <div className="card bg-gradient-to-br from-blue-50 to-blue-100">
              <div className="card-body">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      <BarChart3 className="w-5 h-5 text-blue-600" />
                    </div>
                  </div>
                  <div className="ml-4">
                    <div className="text-sm font-medium text-blue-600 truncate">Total Tasks</div>
                    <div className="text-2xl font-bold text-blue-900">{taskStats.total}</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="card bg-gradient-to-br from-yellow-50 to-yellow-100">
              <div className="card-body">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                      <Clock className="w-5 h-5 text-yellow-600" />
                    </div>
                  </div>
                  <div className="ml-4">
                    <div className="text-sm font-medium text-yellow-600 truncate">To Do</div>
                    <div className="text-2xl font-bold text-yellow-900">{taskStats.todo}</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="card bg-gradient-to-br from-indigo-50 to-indigo-100">
              <div className="card-body">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                      <Users className="w-5 h-5 text-indigo-600" />
                    </div>
                  </div>
                  <div className="ml-4">
                    <div className="text-sm font-medium text-indigo-600 truncate">In Progress</div>
                    <div className="text-2xl font-bold text-indigo-900">{taskStats.inProgress}</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="card bg-gradient-to-br from-green-50 to-green-100">
              <div className="card-body">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    </div>
                  </div>
                  <div className="ml-4">
                    <div className="text-sm font-medium text-green-600 truncate">Completed</div>
                    <div className="text-2xl font-bold text-green-900">{taskStats.done}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-6">
            <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
              <span>Project Progress</span>
              <span>{taskStats.completionRate}% Complete</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-green-400 to-green-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${taskStats.completionRate}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Task Board Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h2 className="text-xl font-semibold text-gray-900">Tasks</h2>
          <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('board')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'board'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Board
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'list'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              List
            </button>
          </div>
        </div>
        <div className="text-sm text-gray-500">
          {allTasks.length} total tasks
        </div>
      </div>

      {/* Tasks Display */}
      <div>
        {tasksLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="spinner"></div>
          </div>
        ) : tasksError ? (
          <ErrorMessage message={tasksError.message} />
        ) : allTasks.length === 0 ? (
          <div className="card text-center py-12">
            <div className="mx-auto h-12 w-12 text-gray-400">
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
            </div>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No tasks yet</h3>
            <p className="mt-1 text-sm text-gray-500">
              Get started by creating a new task for this project.
            </p>
            <div className="mt-6">
              <button
                onClick={() => setIsCreateTaskModalOpen(true)}
                className="btn-primary"
              >
                Add Task
              </button>
            </div>
          </div>
        ) : viewMode === 'board' ? (
          // Kanban Board View
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* To Do Column */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium text-gray-900 flex items-center">
                  <div className="w-3 h-3 bg-yellow-400 rounded-full mr-2"></div>
                  To Do
                </h3>
                <span className="bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded-full">
                  {tasksByStatus.TODO.length}
                </span>
              </div>
              <div className="space-y-3">
                {tasksByStatus.TODO.map((task) => (
                  <TaskCard key={task.id} task={task} onTaskUpdated={refetchTasks} compact />
                ))}
              </div>
            </div>

            {/* In Progress Column */}
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium text-gray-900 flex items-center">
                  <div className="w-3 h-3 bg-blue-400 rounded-full mr-2"></div>
                  In Progress
                </h3>
                <span className="bg-blue-200 text-blue-700 text-xs px-2 py-1 rounded-full">
                  {tasksByStatus.IN_PROGRESS.length}
                </span>
              </div>
              <div className="space-y-3">
                {tasksByStatus.IN_PROGRESS.map((task) => (
                  <TaskCard key={task.id} task={task} onTaskUpdated={refetchTasks} compact />
                ))}
              </div>
            </div>

            {/* Done Column */}
            <div className="bg-green-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium text-gray-900 flex items-center">
                  <div className="w-3 h-3 bg-green-400 rounded-full mr-2"></div>
                  Done
                </h3>
                <span className="bg-green-200 text-green-700 text-xs px-2 py-1 rounded-full">
                  {tasksByStatus.DONE.length}
                </span>
              </div>
              <div className="space-y-3">
                {tasksByStatus.DONE.map((task) => (
                  <TaskCard key={task.id} task={task} onTaskUpdated={refetchTasks} compact />
                ))}
              </div>
            </div>
          </div>
        ) : (
          // List View
          <div className="space-y-4 animate-fade-in">
            {allTasks.map((task) => (
              <TaskCard key={task.id} task={task} onTaskUpdated={refetchTasks} />
            ))}
          </div>
        )}
      </div>

      {/* Create Task Modal */}
      <CreateTaskModal
        isOpen={isCreateTaskModalOpen}
        onClose={() => setIsCreateTaskModalOpen(false)}
        projectId={projectId!}
      />
    </div>
  );
};

export default ProjectDetail;