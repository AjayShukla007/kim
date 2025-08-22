import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation } from '@apollo/client';
import { Calendar, User, MessageSquare } from 'lucide-react';
import { GET_TASK, GET_TASK_COMMENTS } from '../graphql/queries';
import { CREATE_COMMENT, UPDATE_TASK } from '../graphql/mutations';
import { TaskComment } from '../types';
import { TaskDetailSkeleton } from '../components/Skeleton';
import ErrorMessage from '../components/ErrorMessage';
import { LoadingSpinner } from '../components/LoadingSpinner';
import useErrorHandler from '../hooks/useErrorHandler';
import { formatDate, formatDateTime, getStatusColor } from '../lib/utils';

const TaskDetail: React.FC = () => {
  const { taskId } = useParams<{ taskId: string }>();
  const [newComment, setNewComment] = useState('');
  const [authorEmail, setAuthorEmail] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const { handleError } = useErrorHandler();

  const { data: taskData, loading: taskLoading, error: taskError, refetch: refetchTask } = useQuery(
    GET_TASK,
    {
      variables: { id: taskId },
      skip: !taskId,
      onError: (error) => handleError(error, 'loading task details')
    }
  );

  const { data: commentsData, loading: commentsLoading, error: commentsError, refetch: refetchComments } = useQuery(
    GET_TASK_COMMENTS,
    {
      variables: { taskId },
      skip: !taskId,
      onError: (error) => handleError(error, 'loading task comments')
    }
  );

  const [updateTask] = useMutation(UPDATE_TASK, {
    onCompleted: () => {
      refetchTask();
    }
  });

  const [createComment] = useMutation(CREATE_COMMENT, {
    onCompleted: (data) => {
      if (data.createComment.success) {
        setNewComment('');
        setAuthorEmail('');
        refetchComments();
      }
      setIsSubmittingComment(false);
    },
    onError: () => {
      setIsSubmittingComment(false);
    }
  });

  const task = taskData?.task;
  const comments: TaskComment[] = commentsData?.taskComments || [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'TODO':
        return 'bg-gray-100 text-gray-800';
      case 'IN_PROGRESS':
        return 'bg-yellow-100 text-yellow-800';
      case 'DONE':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!task || newStatus === task.status) return;
    
    await updateTask({
      variables: {
        id: task.id,
        input: {
          status: newStatus
        }
      }
    });
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !authorEmail.trim() || isSubmittingComment) return;
    
    setIsSubmittingComment(true);
    await createComment({
      variables: {
        input: {
          content: newComment.trim(),
          authorEmail: authorEmail.trim(),
          taskId: taskId!
        }
      }
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const isOverdue = task?.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'DONE';

  if (taskLoading || commentsLoading) {
    return <TaskDetailSkeleton />;
  }

  if (taskError || commentsError) {
    return <ErrorMessage message="Error loading task details. Please try again." />;
  }

  if (!task) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900">Task not found</h3>
        <p className="mt-1 text-sm text-gray-500">The task you're looking for doesn't exist.</p>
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
            <Link to="/" className="text-gray-400 hover:text-gray-500">
              Dashboard
            </Link>
          </li>
          <li>
            <div className="flex items-center">
              <svg className="flex-shrink-0 h-5 w-5 text-gray-300" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
              <Link to={`/projects/${task.project.id}`} className="ml-4 text-gray-400 hover:text-gray-500">
                {task.project.name}
              </Link>
            </div>
          </li>
          <li>
            <div className="flex items-center">
              <svg className="flex-shrink-0 h-5 w-5 text-gray-300" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
              <span className="ml-4 text-sm font-medium text-gray-500">{task.title}</span>
            </div>
          </li>
        </ol>
      </nav>

      {/* Task Header */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">{task.title}</h1>
              {task.description && (
                <p className="mt-2 text-gray-600">{task.description}</p>
              )}
              
              <div className="mt-4 flex items-center space-x-6 text-sm text-gray-500">
                {task.assigneeEmail && (
                  <div className="flex items-center">
                    <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <span>Assigned to: {task.assigneeEmail}</span>
                  </div>
                )}
                
                {task.dueDate && (
                  <div className={`flex items-center ${
                    isOverdue ? 'text-red-600' : 'text-gray-500'
                  }`}>
                    <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>Due: {formatDate(task.dueDate)}</span>
                    {isOverdue && <span className="ml-1 font-medium">(Overdue)</span>}
                  </div>
                )}
                
                <div className="flex items-center">
                  <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Created: {formatDate(task.createdAt)}</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <span className={`inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium ${getStatusColor(task.status)}`}>
                {task.status.replace('_', ' ')}
              </span>
              
              <select
                value={task.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="block w-32 pl-3 pr-8 py-2 text-sm border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 rounded-md"
              >
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="DONE">Done</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Comments Section */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Comments ({comments.length})</h2>
          
          {/* Add Comment Form */}
          <form onSubmit={handleCommentSubmit} className="mb-6">
            <div className="space-y-3">
              <div>
                <label htmlFor="authorEmail" className="block text-sm font-medium text-gray-700">
                  Your Email
                </label>
                <input
                  type="email"
                  id="authorEmail"
                  value={authorEmail}
                  onChange={(e) => setAuthorEmail(e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="Enter your email"
                  required
                />
              </div>
              <div>
                <label htmlFor="comment" className="block text-sm font-medium text-gray-700">
                  Add a comment
                </label>
                <textarea
                  id="comment"
                  rows={3}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="Write your comment here..."
                  required
                />
              </div>
              <div>
                <button
                  type="submit"
                  disabled={isSubmittingComment || !newComment.trim() || !authorEmail.trim()}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmittingComment ? 'Adding...' : 'Add Comment'}
                </button>
              </div>
            </div>
          </form>
          
          {/* Comments List */}
          <div className="space-y-4">
            {commentsLoading ? (
              <LoadingSpinner />
            ) : commentsError ? (
              <ErrorMessage message={commentsError.message} />
            ) : comments.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No comments yet. Be the first to add one!</p>
            ) : (
              comments.map((comment) => (
                <div key={comment.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <div className="h-8 w-8 bg-indigo-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-sm font-medium">
                          {comment.authorEmail.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <span className="text-sm font-medium text-gray-900">{comment.authorEmail}</span>
                    </div>
                    <span className="text-sm text-gray-500">{formatDate(comment.timestamp)}</span>
                  </div>
                  <p className="text-gray-700">{comment.content}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskDetail;