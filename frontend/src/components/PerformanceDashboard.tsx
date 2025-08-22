import React, { useState, useEffect } from 'react';
import { Activity, Zap, Clock, Eye, BarChart3, X } from 'lucide-react';
import { usePerformanceMonitor, checkPerformanceBudget } from '../utils/performance';

interface PerformanceDashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

const PerformanceDashboard: React.FC<PerformanceDashboardProps> = ({ isOpen, onClose }) => {
  const { metrics, memoryUsage, measureOperation } = usePerformanceMonitor();
  const [isExpanded, setIsExpanded] = useState(false);
  const [budgetCheck, setBudgetCheck] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    if (metrics) {
      setBudgetCheck(checkPerformanceBudget(metrics));
    }
  }, [metrics]);

  if (!isOpen) return null;

  const formatMetric = (value: number | null, unit: string = 'ms') => {
    if (value === null) return 'N/A';
    return `${Math.round(value * 100) / 100}${unit}`;
  };

  const getMetricColor = (value: number | null, threshold: number, reverse: boolean = false) => {
    if (value === null) return 'text-gray-500';
    const isGood = reverse ? value < threshold : value > threshold;
    return isGood ? 'text-green-600' : 'text-red-600';
  };

  const MetricCard: React.FC<{
    title: string;
    value: string;
    icon: React.ReactNode;
    color: string;
    description?: string;
  }> = ({ title, value, icon, color, description }) => (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <div className={`p-2 rounded-lg ${color.includes('red') ? 'bg-red-100' : color.includes('green') ? 'bg-green-100' : 'bg-blue-100'}`}>
            {icon}
          </div>
          <h3 className="text-sm font-medium text-gray-900">{title}</h3>
        </div>
      </div>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      {description && <p className="text-xs text-gray-500 mt-1">{description}</p>}
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <Activity className="h-6 w-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Performance Dashboard</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Close performance dashboard"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6">
          {/* Core Web Vitals */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Zap className="h-5 w-5 mr-2 text-yellow-500" />
              Core Web Vitals
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <MetricCard
                title="Largest Contentful Paint"
                value={formatMetric(metrics?.lcp)}
                icon={<Eye className="h-4 w-4" />}
                color={getMetricColor(metrics?.lcp, 2500, true)}
                description="Time to render largest content element"
              />
              <MetricCard
                title="First Input Delay"
                value={formatMetric(metrics?.fid)}
                icon={<Clock className="h-4 w-4" />}
                color={getMetricColor(metrics?.fid, 100, true)}
                description="Time from first interaction to response"
              />
              <MetricCard
                title="Cumulative Layout Shift"
                value={formatMetric(metrics?.cls, '')}
                icon={<BarChart3 className="h-4 w-4" />}
                color={getMetricColor(metrics?.cls, 0.1, true)}
                description="Visual stability score"
              />
            </div>
          </div>

          {/* Additional Metrics */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Additional Metrics</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <MetricCard
                title="First Contentful Paint"
                value={formatMetric(metrics?.fcp)}
                icon={<Activity className="h-4 w-4" />}
                color={getMetricColor(metrics?.fcp, 1800, true)}
                description="Time to first content render"
              />
              <MetricCard
                title="Time to First Byte"
                value={formatMetric(metrics?.ttfb)}
                icon={<Zap className="h-4 w-4" />}
                color={getMetricColor(metrics?.ttfb, 800, true)}
                description="Server response time"
              />
            </div>
          </div>

          {/* Memory Usage */}
          {memoryUsage && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Memory Usage</h3>
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Used Heap Size</p>
                    <p className="text-lg font-semibold">
                      {Math.round(memoryUsage.usedJSHeapSize / 1024 / 1024 * 100) / 100} MB
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total Heap Size</p>
                    <p className="text-lg font-semibold">
                      {Math.round(memoryUsage.totalJSHeapSize / 1024 / 1024 * 100) / 100} MB
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Usage Percentage</p>
                    <p className={`text-lg font-semibold ${
                      memoryUsage.usagePercentage > 80 ? 'text-red-600' : 
                      memoryUsage.usagePercentage > 60 ? 'text-yellow-600' : 'text-green-600'
                    }`}>
                      {Math.round(memoryUsage.usagePercentage * 100) / 100}%
                    </p>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        memoryUsage.usagePercentage > 80 ? 'bg-red-500' : 
                        memoryUsage.usagePercentage > 60 ? 'bg-yellow-500' : 'bg-green-500'
                      }`}
                      style={{ width: `${Math.min(memoryUsage.usagePercentage, 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Performance Budget */}
          {budgetCheck && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Budget</h3>
              <div className={`p-4 rounded-lg border ${
                budgetCheck.passed ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
              }`}>
                <div className="flex items-center mb-2">
                  <div className={`w-3 h-3 rounded-full mr-2 ${
                    budgetCheck.passed ? 'bg-green-500' : 'bg-red-500'
                  }`}></div>
                  <p className={`font-semibold ${
                    budgetCheck.passed ? 'text-green-800' : 'text-red-800'
                  }`}>
                    {budgetCheck.passed ? 'All metrics within budget' : 'Budget violations detected'}
                  </p>
                </div>
                {!budgetCheck.passed && budgetCheck.violations.length > 0 && (
                  <ul className="text-sm text-red-700 ml-5">
                    {budgetCheck.violations.map((violation: string, index: number) => (
                      <li key={index} className="list-disc">{violation}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {/* Performance Actions */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Actions</h3>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => {
                  measureOperation('Manual Performance Test', () => {
                    // Simulate some work
                    const start = Date.now();
                    while (Date.now() - start < 100) {
                      // Busy wait
                    }
                  });
                }}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                Run Performance Test
              </button>
              <button
                onClick={() => {
                  if ('gc' in window && typeof (window as Record<string, unknown>).gc === 'function') {
                    (window as Record<string, unknown>).gc();
                  } else {
                    alert('Garbage collection not available. Run Chrome with --enable-precise-memory-info flag.');
                  }
                }}
                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
              >
                Force Garbage Collection
              </button>
              <button
                onClick={() => {
                  const data = {
                    metrics,
                    memoryUsage,
                    budgetCheck,
                    timestamp: new Date().toISOString()
                  };
                  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `performance-report-${Date.now()}.json`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors"
              >
                Export Report
              </button>
            </div>
          </div>

          {/* Expanded Details */}
          <div>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center text-blue-600 hover:text-blue-800 transition-colors"
            >
              <BarChart3 className="h-4 w-4 mr-1" />
              {isExpanded ? 'Hide' : 'Show'} Technical Details
            </button>
            {isExpanded && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <pre className="text-xs text-gray-700 overflow-x-auto">
                  {JSON.stringify({ metrics, memoryUsage, budgetCheck }, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerformanceDashboard;