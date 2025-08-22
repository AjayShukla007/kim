import React, { useState, useMemo } from 'react';
import { useQuery } from '@apollo/client';
import { GET_PROJECTS, GET_PROJECT_STATS } from '../graphql/queries';
import { Project } from '../types';
import ProjectCard from '../components/ProjectCard';
import CreateProjectModal from '../components/CreateProjectModal';
import { DashboardSkeleton } from '../components/Skeleton';
import ErrorMessage from '../components/ErrorMessage';
import useErrorHandler from '../hooks/useErrorHandler';

interface Organization {
  id: string;
  name: string;
  slug: string;
  contactEmail: string;
}

interface DashboardProps {
  selectedOrganization: Organization | null;
}

const Dashboard: React.FC<DashboardProps> = ({ selectedOrganization }) => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const { handleError } = useErrorHandler();
  
  const { data: projectData, loading: projectLoading, error, refetch } = useQuery(
    GET_PROJECTS,
    {
      variables: { organizationId: selectedOrganization?.id },
      skip: !selectedOrganization,
      onError: (error) => handleError(error, 'loading projects'),
    }
  );

  // Project statistics query - currently unused but kept for future implementation
  useQuery(
    GET_PROJECT_STATS,
    {
      variables: { organizationId: selectedOrganization?.id },
      skip: !selectedOrganization,
      onError: (error) => handleError(error, 'loading project statistics'),
    }
  );

  const projects: Project[] = projectData?.projects || [];

  // Filter projects based on status
  const filteredProjects = useMemo(() => {
    if (statusFilter === 'ALL') return projects;
    return projects.filter(project => project.status === statusFilter);
  }, [projects, statusFilter]);

  // Calculate project statistics
  const projectStats = useMemo(() => {
    const total = projects.length;
    const active = projects.filter(p => p.status === 'ACTIVE').length;
    const completed = projects.filter(p => p.status === 'COMPLETED').length;
    const onHold = projects.filter(p => p.status === 'ON_HOLD').length;
    const overdue = projects.filter(p => {
      if (!p.dueDate) return false;
      return new Date(p.dueDate) < new Date() && p.status !== 'COMPLETED';
    }).length;
    
    return { total, active, completed, onHold, overdue };
  }, [projects]);

  const handleProjectCreated = () => {
    setIsCreateModalOpen(false);
    refetch();
  };

  if (!selectedOrganization) {
    return (
      <div className="text-center py-12">
        <div className="mx-auto h-12 w-12 text-gray-400">
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-4m-5 0H9m0 0H5m0 0h2M7 7h.01M7 11h.01M7 15h.01" />
          </svg>
        </div>
        <h3 className="mt-2 text-lg font-medium text-gray-900">No Organization Selected</h3>
        <p className="mt-1 text-sm text-gray-500">
          Please select an organization from the dropdown above to view projects.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex justify-between items-center animate-slide-in">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-2">
                {selectedOrganization.name}
              </h1>
              <p className="text-xl text-gray-600">
                Manage your projects and track progress across your organization.
              </p>
            </div>
            <div className="mt-4 flex md:mt-0 md:ml-4">
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="btn-primary hover-scale shadow-lg hover:shadow-xl"
              >
                <svg className="-ml-1 mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Create Project
              </button>
            </div>
          </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 lg:gap-6 animate-slide-in-up">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-6 hover-lift group">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-200">
                <svg className="w-1 h-1 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
            </div>
            <div className="ml-5">
              <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Total Projects</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{projectStats.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-6 hover-lift group">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-200">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
            <div className="ml-5">
              <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Active</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{projectStats.active}</p>
            </div>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-6 hover-lift group">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-200">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div className="ml-5">
              <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Completed</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{projectStats.completed}</p>
            </div>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-6 hover-lift group">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-200">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div className="ml-5">
              <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">On Hold</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{projectStats.onHold}</p>
            </div>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-6 hover-lift group">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-200">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
            </div>
            <div className="ml-5">
              <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Overdue</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{projectStats.overdue}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
        <div className="animate-fade-in">
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-3 shadow-lg border border-white/20">
            <nav className="flex flex-wrap gap-2">
            {[
              { key: 'ALL', label: 'All Projects', count: projectStats.total, color: 'indigo' },
              { key: 'ACTIVE', label: 'Active', count: projectStats.active, color: 'green' },
              { key: 'COMPLETED', label: 'Completed', count: projectStats.completed, color: 'blue' },
              { key: 'ON_HOLD', label: 'On Hold', count: projectStats.onHold, color: 'yellow' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setStatusFilter(tab.key)}
                className={`px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-300 hover-scale ${
                  statusFilter === tab.key
                    ? `bg-gradient-to-r from-${tab.color}-500 to-${tab.color}-600 text-white shadow-lg`
                    : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
                }`}
              >
                {tab.label}
                <span className={`ml-2 py-1 px-2 rounded-full text-xs font-bold ${
                  statusFilter === tab.key
                    ? 'bg-white/20 text-white'
                    : 'bg-gray-200 text-gray-700'
                }`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Projects Grid */}
      <div>
        {projectLoading ? (
          <DashboardSkeleton />
        ) : error ? (
          <ErrorMessage message={error.message} />
        ) : filteredProjects.length === 0 ? (
          <div className="text-center py-20 animate-fade-in">
            <div className="mx-auto h-20 w-20 text-gray-400 mb-6">
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-full h-full">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h3 className="text-2xl font-semibold text-gray-900 mb-2">
              {statusFilter === 'ALL' ? 'No projects yet' : `No ${statusFilter.toLowerCase().replace('_', ' ')} projects`}
            </h3>
            <p className="text-lg text-gray-500 max-w-md mx-auto mb-8">
              {statusFilter === 'ALL' 
                ? `Get started by creating your first project for ${selectedOrganization.name}.`
                : `There are no projects with ${statusFilter.toLowerCase().replace('_', ' ')} status.`
              }
            </p>
            {statusFilter === 'ALL' && (
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="btn-primary hover-scale shadow-lg hover:shadow-xl"
              >
                <svg className="-ml-1 mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Create Your First Project
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6 animate-slide-in-up">
            {filteredProjects.map((project, index) => (
              <div key={project.id} className="animate-fade-in" style={{animationDelay: `${index * 100}ms`}}>
                <ProjectCard project={project} index={index} />
              </div>
            ))}
          </div>
        )}
      </div>

          {/* Create Project Modal */}
          <CreateProjectModal
            isOpen={isCreateModalOpen}
            onClose={() => setIsCreateModalOpen(false)}
            onProjectCreated={handleProjectCreated}
            organizationId={selectedOrganization.id}
          />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;