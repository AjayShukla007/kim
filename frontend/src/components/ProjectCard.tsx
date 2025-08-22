import React from 'react';
import { Link } from 'react-router-dom';
import { Project } from '../types';

interface ProjectCardProps {
  project: Project;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const getStatusColor = (status: Project['status']) => {
    switch (status) {
      case 'ACTIVE':
        return 'from-green-500 to-green-600 text-white';
      case 'COMPLETED':
        return 'from-blue-500 to-blue-600 text-white';
      case 'ON_HOLD':
        return 'from-yellow-500 to-yellow-600 text-white';
      case 'CANCELLED':
        return 'from-red-500 to-red-600 text-white';
      default:
        return 'from-gray-400 to-gray-500 text-white';
    }
  };

  const getStatusBadgeColor = (status: Project['status']) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-800';
      case 'COMPLETED':
        return 'bg-blue-100 text-blue-800';
      case 'ON_HOLD':
        return 'bg-yellow-100 text-yellow-800';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 80) return 'bg-green-500';
    if (percentage >= 50) return 'bg-blue-500';
    if (percentage >= 25) return 'bg-yellow-500';
    return 'bg-gray-400';
  };

  const completionPercentage = project.taskCount > 0 
    ? Math.round((project.completedTasks / project.taskCount) * 100)
    : 0;

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'No due date';
    return new Date(dateString).toLocaleDateString();
  };

  const isOverdue = project.dueDate && new Date(project.dueDate) < new Date();

  return (
    <Link to={`/projects/${project.id}`} className="block">
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 hover:shadow-2xl hover-lift transition-all duration-300 p-6 group overflow-hidden relative">
        {/* Background gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        
        <div className="relative z-10">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 shadow-lg bg-gradient-to-br ${getStatusColor(project.status)}`}>
                <svg className="w-5 h-5 text-white transition-transform duration-300 group-hover:scale-110" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm0 4a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zm8 0a1 1 0 011-1h4a1 1 0 011 1v6a1 1 0 01-1 1h-4a1 1 0 01-1-1v-6z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-900 group-hover:text-indigo-600 transition-colors duration-300 mb-1">{project.name}</h3>
                <p className="text-sm text-gray-600 line-clamp-2">{project.description || 'No description available'}</p>
              </div>
            </div>
            <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 group-hover:scale-105 shadow-sm ${getStatusBadgeColor(project.status)}`}>
              {project.status.replace('_', ' ')}
            </span>
          </div>
          <div className="mb-6">
            <div className="flex items-center justify-between text-sm font-semibold text-gray-700 mb-3">
              <span>Progress</span>
              <span className="text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">{completionPercentage}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden shadow-inner">
              <div
                className={`h-4 rounded-full progress-bar transition-all duration-1000 ease-out transform origin-left group-hover:scale-y-105 shadow-sm ${getProgressColor(completionPercentage)}`}
                style={{ width: `${completionPercentage}%` }}
              ></div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-gray-100/50">
            <div className="flex items-center text-sm text-gray-600">
              <div className="flex items-center bg-gray-50/80 backdrop-blur-sm rounded-xl px-4 py-2 shadow-sm border border-gray-100">
                <svg className="mr-2 h-4 w-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
                <span className="font-semibold text-gray-900">{project.completedTasks}</span>
                <span className="mx-1 text-gray-400">/</span>
                <span className="font-medium">{project.taskCount}</span>
                <span className="ml-1 text-gray-600">tasks</span>
              </div>
            </div>
            <div className={`flex items-center text-sm font-semibold rounded-xl px-4 py-2 shadow-sm border transition-all duration-200 ${
              isOverdue 
                ? 'text-red-700 bg-red-50 border-red-200 group-hover:bg-red-100' 
                : 'text-gray-700 bg-gray-50/80 border-gray-200 group-hover:bg-gray-100'
            }`}>
              <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {formatDate(project.dueDate)}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ProjectCard;