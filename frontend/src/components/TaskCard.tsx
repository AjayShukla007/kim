import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, User, Trash2, ChevronDown } from 'lucide-react';
import { UPDATE_TASK, DELETE_TASK } from '../graphql/mutations';
import { GET_PROJECT } from '../graphql/queries';
import { Task } from '../types';
import { formatDate, getStatusColor } from '../lib/utils';
import useOptimisticMutation from '../hooks/useOptimisticMutation';
import { useAccessibility } from '../hooks/useAccessibility';

interface TaskCardProps {
  task: Task;
  onClick?: () => void;
  onTaskUpdated?: () => void;
  compact?: boolean;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, onTaskUpdated, compact = false }) => {
  const [isActionsOpen, setIsActionsOpen] = useState(false);
  const { announceLiveRegion } = useAccessibility({ announceChanges: true });
  const [updateTask] = useOptimisticMutation(UPDATE_TASK, {
    optimisticResponse: (variables) => ({
      updateTask: {
        __typename: 'UpdateTaskPayload',
        success: true,
        task: {
          ...task,
          ...variables.input,
          updatedAt: new Date().toISOString(),
        },
        errors: null,
      },
    }),
    update: (cache, { data }) => {
      if (data?.updateTask?.success && data.updateTask.task) {
        const existingProject = cache.readQuery({
          query: GET_PROJECT,
          variables: { id: task.project.id },
        });

        if (existingProject) {
          cache.writeQuery({
            query: GET_PROJECT,
            variables: { id: task.project.id },
            data: {
              ...existingProject,
              project: {
                ...existingProject.project,
                tasks: existingProject.project.tasks.map((t: Task) =>
                  t.id === task.id ? data.updateTask.task : t
                ),
              },
            },
          });
        }
      }
    },
    successMessage: 'Task updated successfully!',
    errorContext: 'updating task',
  });

  const [deleteTask] = useOptimisticMutation(DELETE_TASK, {
    optimisticResponse: () => ({
      deleteTask: {
        __typename: 'DeleteTaskPayload',
        success: true,
        errors: null,
      },
    }),
    update: (cache) => {
      const existingProject = cache.readQuery({
          query: GET_PROJECT,
          variables: { id: task.project.id },
        });

        if (existingProject) {
          cache.writeQuery({
            query: GET_PROJECT,
            variables: { id: task.project.id },
          data: {
            ...existingProject,
            project: {
              ...existingProject.project,
              tasks: existingProject.project.tasks.filter((t: Task) => t.id !== task.id),
            },
          },
        });
      }
    },
    successMessage: 'Task deleted successfully!',
    errorContext: 'deleting task',
  });



  const getStatusIcon = (status: Task['status']) => {
    switch (status) {
      case 'TODO':
        return (
          <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'IN_PROGRESS':
        return (
          <svg className="h-5 w-5 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'DONE':
        return (
          <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 24 24">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        );
      default:
        return null;
    }
  };

  const handleStatusChange = async (newStatus: Task['status']) => {
    if (newStatus === task.status) return;
    
    const oldStatus = task.status;
    await updateTask({
      variables: {
        id: task.id,
        input: {
          status: newStatus
        }
      }
    });
    announceLiveRegion(`Task status changed from ${oldStatus} to ${newStatus}`);
    onTaskUpdated?.();
  };

  const handleDelete = async (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    if (window.confirm('Are you sure you want to delete this task?')) {
      await deleteTask({
        variables: {
          id: task.id
        }
      });
      announceLiveRegion(`Task "${task.title}" deleted`);
      onTaskUpdated?.();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setIsActionsOpen(!isActionsOpen);
    }
  };

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'DONE';

  return (
    <div 
      className={`card animate-fade-in group hover:shadow-lg hover-lift transition-all duration-300 ${compact ? 'p-3' : ''}`}
      role="article"
      aria-labelledby={`task-title-${task.id}`}
      aria-describedby={`task-description-${task.id}`}
    >
      <div className={compact ? '' : 'card-body'}>
        <div className={`flex ${compact ? 'flex-col space-y-2' : 'items-start justify-between'}`}>
          {compact ? (
            <>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="flex-shrink-0">
                    <div className="p-1 rounded bg-gray-50 group-hover:bg-indigo-50 transition-colors duration-200">
                      {getStatusIcon(task.status)}
                    </div>
                  </div>
                  <Link 
                    to={`/tasks/${task.id}`}
                    id={`task-title-${task.id}`}
                    className="text-sm font-medium text-gray-900 hover:text-indigo-600 transition-all duration-200 focus-ring group-hover:text-indigo-600 truncate hover:scale-105"
                    aria-describedby={task.description ? `task-description-${task.id}` : undefined}
                  >
                    {task.title}
                  </Link>
                </div>
                <span className={`badge text-xs transition-all duration-200 group-hover:scale-105 ${getStatusColor(task.status).replace('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ', '')}`}>
                  {task.status.replace('_', ' ')}
                </span>
              </div>
              
              {task.description && (
                <p 
                  id={`task-description-${task.id}`}
                  className="text-xs text-gray-600 line-clamp-2 leading-relaxed"
                >
                  {task.description}
                </p>
              )}
              
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  {task.assigneeEmail && (
                    <div className="flex items-center text-gray-600">
                      <User size={12} className="mr-1" />
                      <span className="truncate max-w-[80px]">{task.assigneeEmail}</span>
                    </div>
                  )}
                  
                  {task.dueDate && (
                    <div className={`flex items-center ${
                      isOverdue ? 'text-red-600' : 'text-gray-600'
                    }`}>
                      <Calendar size={12} className="mr-1" />
                      <span>{formatDate(task.dueDate)}</span>
                    </div>
                  )}
                </div>
                
                <div className="relative">
                  <button
                    onClick={() => setIsActionsOpen(!isActionsOpen)}
                    onKeyDown={handleKeyDown}
                    className="text-gray-400 hover:text-gray-600 transition-all duration-200 hover:bg-gray-100 hover:scale-110 rounded p-1"
                    aria-expanded={isActionsOpen}
                    aria-haspopup="true"
                    aria-label={`Task actions for ${task.title}`}
                  >
                    <ChevronDown size={14} className={`transform transition-all duration-300 ${isActionsOpen ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {isActionsOpen && (
                    <div 
                      className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 min-w-[140px] animate-fade-in"
                      role="menu"
                      aria-label="Task actions menu"
                    >
                      <div className="p-2">
                        <label htmlFor={`status-${task.id}`} className="block text-xs font-medium text-gray-700 mb-1">
                          Status
                        </label>
                        <select
                          id={`status-${task.id}`}
                          value={task.status}
                          onChange={(e) => {
                            handleStatusChange(e.target.value as Task['status']);
                            setIsActionsOpen(false);
                          }}
                          className="select-field w-full text-xs"
                          aria-label={`Change status for task ${task.title}`}
                        >
                          <option value="TODO">To Do</option>
                          <option value="IN_PROGRESS">In Progress</option>
                          <option value="DONE">Done</option>
                        </select>
                      </div>
                      
                      <div className="border-t border-gray-100">
                        <button
                          onClick={() => {
                            handleDelete();
                            setIsActionsOpen(false);
                          }}
                          className="w-full text-left px-2 py-1.5 text-xs text-red-600 hover:bg-red-50 transition-colors focus-ring rounded-b-lg"
                          role="menuitem"
                          aria-label={`Delete task ${task.title}`}
                        >
                          <div className="flex items-center gap-2">
                            <Trash2 size={12} />
                            <span>Delete</span>
                          </div>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-start space-x-4 flex-1">
                <div className="flex-shrink-0 mt-1">
                  <div className="p-2 rounded-lg bg-gray-50 group-hover:bg-indigo-50 transition-colors duration-200">
                    {getStatusIcon(task.status)}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-2">
                    <Link 
                      to={`/tasks/${task.id}`}
                      id={`task-title-${task.id}`}
                      className="text-lg font-semibold text-gray-900 hover:text-indigo-600 transition-colors duration-200 focus-ring group-hover:text-indigo-600"
                      aria-describedby={task.description ? `task-description-${task.id}` : undefined}
                    >
                      {task.title}
                    </Link>
                    <span className={`badge ${getStatusColor(task.status).replace('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ', '')}`}>
                      {task.status.replace('_', ' ')}
                    </span>
                  </div>
              
              {task.description && (
                <p 
                  id={`task-description-${task.id}`}
                  className="text-gray-600 line-clamp-2 leading-relaxed mb-3"
                >
                  {task.description}
                </p>
              )}
              
              <div className="flex items-center gap-4 text-sm">
                {task.assigneeEmail && (
                  <div className="flex items-center bg-gray-50 rounded-lg px-3 py-1.5">
                    <svg className="mr-2 h-4 w-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <span className="text-gray-700 font-medium">{task.assigneeEmail}</span>
                  </div>
                )}
                
                {task.dueDate && (
                  <div className={`flex items-center rounded-lg px-3 py-1.5 font-medium ${
                    isOverdue ? 'text-red-600 bg-red-50' : 'text-gray-600 bg-gray-50'
                  }`}>
                    <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    {formatDate(task.dueDate)}
                    {isOverdue && <span className="ml-1 text-xs font-semibold">(Overdue)</span>}
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Actions */}
          <div className="relative flex-shrink-0 ml-4">
            <button
              onClick={() => setIsActionsOpen(!isActionsOpen)}
              onKeyDown={handleKeyDown}
              className="btn-secondary text-sm py-2 px-3 opacity-0 group-hover:opacity-100 transition-all duration-200"
              aria-expanded={isActionsOpen}
              aria-haspopup="true"
              aria-label={`Task actions for ${task.title}`}
            >
              Actions
              <ChevronDown size={14} className={`ml-1 transform transition-transform ${isActionsOpen ? 'rotate-180' : ''}`} />
            </button>
            
            {isActionsOpen && (
              <div 
                className="absolute right-0 top-full mt-2 bg-white border border-gray-200 rounded-xl shadow-xl z-10 min-w-[180px] animate-fade-in"
                role="menu"
                aria-label="Task actions menu"
              >
                <div className="p-4">
                  <label htmlFor={`status-${task.id}`} className="block text-sm font-semibold text-gray-700 mb-2">
                    Change Status
                  </label>
                  <select
                    id={`status-${task.id}`}
                    value={task.status}
                    onChange={(e) => {
                      handleStatusChange(e.target.value as Task['status']);
                      setIsActionsOpen(false);
                    }}
                    className="select-field w-full"
                    aria-label={`Change status for task ${task.title}`}
                  >
                    <option value="TODO">To Do</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="DONE">Done</option>
                  </select>
                </div>
                
                <div className="border-t border-gray-100">
                  <button
                    onClick={() => {
                      handleDelete();
                      setIsActionsOpen(false);
                    }}
                    className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors focus-ring rounded-b-xl"
                    role="menuitem"
                    aria-label={`Delete task ${task.title}`}
                  >
                    <div className="flex items-center gap-3">
                      <Trash2 size={16} />
                      <span className="font-medium">Delete Task</span>
                    </div>
                  </button>
                </div>
              </div>
            )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskCard;