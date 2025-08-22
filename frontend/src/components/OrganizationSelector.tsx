import React, { useState } from 'react';
import { useQuery } from '@apollo/client';
import { GET_ORGANIZATIONS } from '../graphql/queries';
import CreateOrganizationModal from './CreateOrganizationModal';
import { useErrorHandler } from '../hooks/useErrorHandler';
import ErrorMessage from './ErrorMessage';

interface Organization {
  id: string;
  name: string;
  slug: string;
  contactEmail: string;
}

interface OrganizationSelectorProps {
  selectedOrganization: Organization | null;
  onOrganizationChange: (organization: Organization) => void;
}

const OrganizationSelector: React.FC<OrganizationSelectorProps> = ({
  selectedOrganization,
  onOrganizationChange
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const { handleError } = useErrorHandler();

  const { data, loading, error, refetch } = useQuery(GET_ORGANIZATIONS, {
    fetchPolicy: 'cache-and-network',
    onError: (error) => handleError(error, 'loading organizations')
  });

  const organizations = data?.organizations || [];

  const handleOrganizationSelect = (organization: Organization) => {
    onOrganizationChange(organization);
    setIsDropdownOpen(false);
  };

  const handleCreateOrganization = (newOrganization: Organization) => {
    onOrganizationChange(newOrganization);
    setIsCreateModalOpen(false);
  };

  if (loading) {
    return (
      <div className="flex items-center space-x-2">
        <div className="w-6 h-6 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
        <span className="text-gray-600">Loading organizations...</span>
      </div>
    );
  }

  if (error) {
    return (
      <ErrorMessage 
        message="Failed to load organizations" 
        onRetry={() => refetch()}
        className="mb-4"
      />
    );
  }

  return (
    <>
      <div className="relative">
        <button
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
        >
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <span className="text-white font-semibold text-sm">
                {selectedOrganization?.name?.charAt(0)?.toUpperCase() || '?'}
              </span>
            </div>
            <div className="text-left">
              <div className="font-medium text-gray-900">
                {selectedOrganization?.name || 'Select Organization'}
              </div>
              {selectedOrganization && (
                <div className="text-xs text-gray-500">
                  {selectedOrganization.slug}
                </div>
              )}
            </div>
          </div>
          <svg
            className={`w-4 h-4 text-gray-400 transition-transform ${
              isDropdownOpen ? 'rotate-180' : ''
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {isDropdownOpen && (
          <div className="absolute top-full left-0 mt-1 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
            <div className="p-2">
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wide px-3 py-2">
                Organizations ({organizations.length})
              </div>
              
              {organizations.length === 0 ? (
                <div className="px-3 py-4 text-center text-gray-500">
                  <div className="mb-2">
                    <svg className="w-12 h-12 mx-auto text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  <p className="text-sm">No organizations found</p>
                  <p className="text-xs text-gray-400 mt-1">Create your first organization to get started</p>
                </div>
              ) : (
                <div className="max-h-60 overflow-y-auto">
                  {organizations.map((org: Organization) => (
                    <button
                      key={org.id}
                      onClick={() => handleOrganizationSelect(org)}
                      className={`w-full text-left px-3 py-2 rounded-md hover:bg-gray-50 transition-colors ${
                        selectedOrganization?.id === org.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-white font-semibold text-sm">
                            {org.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-gray-900 truncate">{org.name}</div>
                          <div className="text-xs text-gray-500 truncate">{org.slug}</div>
                          <div className="text-xs text-gray-400 truncate">{org.contactEmail}</div>
                        </div>
                        {selectedOrganization?.id === org.id && (
                          <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}
              
              <div className="border-t border-gray-100 mt-2 pt-2">
                <button
                  onClick={() => {
                    setIsCreateModalOpen(true);
                    setIsDropdownOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 text-blue-600 hover:bg-blue-50 rounded-md transition-colors flex items-center space-x-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  <span className="font-medium">Create New Organization</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Click outside to close dropdown */}
      {isDropdownOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsDropdownOpen(false)}
        />
      )}

      <CreateOrganizationModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onOrganizationCreated={handleCreateOrganization}
      />
    </>
  );
};

export default OrganizationSelector;