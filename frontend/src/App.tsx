import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import ErrorBoundary from './components/ErrorBoundary';
import GlobalErrorHandler from './components/GlobalErrorHandler';
import Layout from './components/Layout';
import { useSkipLinks, useReducedMotion, useHighContrast } from './hooks/useAccessibility';
import { createPerformantLazyComponent, useRoutePreloading } from './utils/lazyLoading';
import { performanceMonitor } from './utils/performance';
import './App.css';

interface Organization {
  id: string;
  name: string;
  slug: string;
  contactEmail: string;
}

// Lazy load pages with performance monitoring
const Dashboard = createPerformantLazyComponent(
  () => performanceMonitor.measureAsyncOperation(
    'Dashboard Import',
    () => import('./pages/Dashboard')
  ),
  'dashboard',
  { preload: true, priority: 'high' }
);

const ProjectDetail = createPerformantLazyComponent(
  () => performanceMonitor.measureAsyncOperation(
    'ProjectDetail Import',
    () => import('./pages/ProjectDetail')
  ),
  'project-detail',
  { priority: 'low' }
);

const TaskDetail = createPerformantLazyComponent(
  () => performanceMonitor.measureAsyncOperation(
    'TaskDetail Import',
    () => import('./pages/TaskDetail')
  ),
  'task-detail',
  { priority: 'low' }
);

function App() {
  // Organization state management
  const [selectedOrganization, setSelectedOrganization] = useState<Organization | null>(null);
  
  // Initialize accessibility features
  useSkipLinks();
  const prefersReducedMotion = useReducedMotion();
  const prefersHighContrast = useHighContrast();
  
  // Initialize route preloading
  useRoutePreloading();

  const handleOrganizationChange = (organization: Organization | null) => {
    setSelectedOrganization(organization);
  };

  return (
    <GlobalErrorHandler>
      <ErrorBoundary>
        <div 
          className="min-h-screen bg-gray-50"
          data-reduced-motion={prefersReducedMotion}
          data-high-contrast={prefersHighContrast}
        >
          <Layout
            selectedOrganization={selectedOrganization}
            onOrganizationChange={handleOrganizationChange}
          >
          <main id="main-content" tabIndex={-1} className="animate-fade-in">
            <div className="animate-slide-in-up">
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route 
                  path="/dashboard" 
                  element={<Dashboard selectedOrganization={selectedOrganization} />} 
                />
                <Route 
                  path="/projects/:id" 
                  element={<ProjectDetail selectedOrganization={selectedOrganization} />} 
                />
                <Route path="/tasks/:id" element={<TaskDetail />} />
              </Routes>
            </div>
          </main>
          </Layout>
        </div>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
              borderRadius: '12px',
              boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            },
            className: 'animate-slide-in hover-lift',
            success: {
              duration: 3000,
              className: 'animate-bounce-in',
              iconTheme: {
                primary: '#4ade80',
                secondary: '#fff',
              },
              style: {
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              },
            },
            error: {
              duration: 5000,
              className: 'animate-slide-in',
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
              style: {
                background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
              },
            },
            loading: {
              className: 'animate-pulse',
              style: {
                background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
              },
            },
          }}
        />
      </ErrorBoundary>
    </GlobalErrorHandler>
  );
}

export default App;
