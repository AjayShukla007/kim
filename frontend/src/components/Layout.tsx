import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Database, Activity, Building2 } from 'lucide-react';
import CacheManager from './CacheManager';
import PerformanceDashboard from './PerformanceDashboard';
import OrganizationSelector from './OrganizationSelector';
import { useQuery } from '@apollo/client';
import { GET_ORGANIZATIONS } from '../graphql/queries';
import { useErrorHandler } from '../hooks/useErrorHandler';

interface Organization {
  id: string;
  name: string;
  slug: string;
  contactEmail: string;
}

interface LayoutProps {
  children: React.ReactNode;
  selectedOrganization?: Organization | null;
  onOrganizationChange?: (organization: Organization | null) => void;
}

const Layout: React.FC<LayoutProps> = ({ 
  children, 
  selectedOrganization, 
  onOrganizationChange 
}) => {
  const location = useLocation();
  const [isCacheManagerOpen, setIsCacheManagerOpen] = useState(false);
  const [isPerformanceDashboardOpen, setIsPerformanceDashboardOpen] = useState(false);
  const [localSelectedOrganization, setLocalSelectedOrganization] = useState<Organization | null>(null);

  const { handleError } = useErrorHandler();
  
  const { data: organizationsData } = useQuery(GET_ORGANIZATIONS, {
    fetchPolicy: 'cache-first',
    onError: (error) => handleError(error, 'loading organizations in layout')
  });

  // Auto-select first organization if none selected
  useEffect(() => {
    if (!selectedOrganization && !localSelectedOrganization && organizationsData?.organizations?.length > 0) {
      const firstOrg = organizationsData.organizations[0];
      setLocalSelectedOrganization(firstOrg);
      onOrganizationChange?.(firstOrg);
    }
  }, [organizationsData, selectedOrganization, localSelectedOrganization, onOrganizationChange]);

  const currentOrganization = selectedOrganization || localSelectedOrganization;

  const handleOrganizationChange = (organization: Organization) => {
    setLocalSelectedOrganization(organization);
    onOrganizationChange?.(organization);
  };

  const navigation = [
    { name: 'Dashboard', href: '/', current: location.pathname === '/' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-lg border-b border-gray-200 animate-slide-in">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-6">
              <div className="flex-shrink-0 flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-xl font-bold text-gray-900">
                  Project Manager
                </h1>
              </div>
              
              {/* Organization Selector */}
              <div className="flex-1 max-w-sm">
                <OrganizationSelector
                  selectedOrganization={currentOrganization}
                  onOrganizationChange={handleOrganizationChange}
                />
              </div>
            </div>
              
            <div className="flex items-center justify-between">
              <div className="hidden sm:flex sm:space-x-6">
                {navigation.map((item, index) => (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`${
                      item.current
                        ? 'border-blue-500 text-gray-900 scale-105'
                        : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 hover:scale-105'
                    } inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-all duration-300 ease-out animate-slide-in hover-lift`}
                    style={{'--index': index}}
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setIsCacheManagerOpen(true)}
                  className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all duration-200 hover-scale"
                  title="Cache Manager"
                >
                  <Database size={16} className="transition-transform duration-200 group-hover:rotate-12" />
                  <span className="hidden lg:inline">Cache</span>
                </button>
                <button
                  onClick={() => setIsPerformanceDashboardOpen(true)}
                  className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all duration-200 hover-scale"
                  title="Performance Dashboard"
                >
                  <Activity size={16} className="transition-transform duration-200 group-hover:scale-110" />
                  <span className="hidden lg:inline">Performance</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8 animate-fade-in">
        <div className="px-4 py-6 sm:px-0 animate-slide-in-up">
          {children}
        </div>
      </main>

      {/* Cache Manager Modal */}
      <CacheManager
        isOpen={isCacheManagerOpen}
        onClose={() => setIsCacheManagerOpen(false)}
      />
      <PerformanceDashboard
        isOpen={isPerformanceDashboardOpen}
        onClose={() => setIsPerformanceDashboardOpen(false)}
      />
    </div>
  );
};

export default Layout;