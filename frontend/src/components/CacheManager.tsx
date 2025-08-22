import React, { useState, useEffect } from 'react';
import { Trash2, Download, Upload, BarChart3, RefreshCw } from 'lucide-react';
import { toast } from 'react-hot-toast';
import {
  clearCache,
  getCacheSize,
  optimizeCache,
  exportCache,
  importCache,
  getCacheAnalytics
} from '../lib/cachePersistence';

interface CacheManagerProps {
  isOpen: boolean;
  onClose: () => void;
}

const CacheManager: React.FC<CacheManagerProps> = ({ isOpen, onClose }) => {
  const [cacheSize, setCacheSize] = useState<string>('0 KB');
  const [analytics, setAnalytics] = useState({
    hits: 0,
    misses: 0,
    hitRate: 0,
    totalQueries: 0
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      updateCacheInfo();
    }
  }, [isOpen]);

  const updateCacheInfo = async () => {
    try {
      const size = await getCacheSize();
      const stats = getCacheAnalytics();
      setCacheSize(size);
      setAnalytics(stats);
    } catch (error) {
      console.error('Failed to get cache info:', error);
    }
  };

  const handleClearCache = async () => {
    try {
      setIsLoading(true);
      await clearCache();
      await updateCacheInfo();
      toast.success('Cache cleared successfully');
    } catch {
      toast.error('Failed to clear cache');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOptimizeCache = async () => {
    try {
      setIsLoading(true);
      await optimizeCache();
      await updateCacheInfo();
      toast.success('Cache optimized successfully');
    } catch {
      toast.error('Failed to optimize cache');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportCache = async () => {
    try {
      setIsLoading(true);
      const cacheData = await exportCache();
      const blob = new Blob([JSON.stringify(cacheData, null, 2)], {
        type: 'application/json'
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cache-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('Cache exported successfully');
    } catch {
      toast.error('Failed to export cache');
    } finally {
      setIsLoading(false);
    }
  };

  const handleImportCache = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setIsLoading(true);
      const text = await file.text();
      const cacheData = JSON.parse(text);
      await importCache(cacheData);
      await updateCacheInfo();
      toast.success('Cache imported successfully');
    } catch {
      toast.error('Failed to import cache');
    } finally {
      setIsLoading(false);
      // Reset file input
      event.target.value = '';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Cache Manager</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            ×
          </button>
        </div>

        {/* Cache Statistics */}
        <div className="mb-6">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Statistics</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 p-3 rounded-lg">
              <div className="text-sm text-gray-600">Cache Size</div>
              <div className="text-lg font-semibold text-gray-900">{cacheSize}</div>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg">
              <div className="text-sm text-gray-600">Hit Rate</div>
              <div className="text-lg font-semibold text-gray-900">
                {analytics.hitRate.toFixed(1)}%
              </div>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg">
              <div className="text-sm text-gray-600">Cache Hits</div>
              <div className="text-lg font-semibold text-green-600">{analytics.hits}</div>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg">
              <div className="text-sm text-gray-600">Cache Misses</div>
              <div className="text-lg font-semibold text-red-600">{analytics.misses}</div>
            </div>
          </div>
        </div>

        {/* Cache Actions */}
        <div className="space-y-3">
          <button
            onClick={handleClearCache}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Trash2 size={16} />
            Clear Cache
          </button>

          <button
            onClick={handleOptimizeCache}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <RefreshCw size={16} />
            Optimize Cache
          </button>

          <button
            onClick={handleExportCache}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Download size={16} />
            Export Cache
          </button>

          <div className="relative">
            <input
              type="file"
              accept=".json"
              onChange={handleImportCache}
              disabled={isLoading}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
            />
            <button
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Upload size={16} />
              Import Cache
            </button>
          </div>

          <button
            onClick={updateCacheInfo}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <BarChart3 size={16} />
            Refresh Stats
          </button>
        </div>

        {isLoading && (
          <div className="mt-4 text-center text-sm text-gray-600">
            Processing...
          </div>
        )}
      </div>
    </div>
  );
};

export default CacheManager;