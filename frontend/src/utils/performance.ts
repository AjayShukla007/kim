// Dynamic import for web-vitals to avoid module resolution issues
let webVitals: typeof import('web-vitals') | null = null;

const loadWebVitals = async () => {
  if (!webVitals) {
    webVitals = await import('web-vitals');
  }
  return webVitals;
};

// Performance metrics interface
interface PerformanceMetrics {
  cls: number | null;
  fid: number | null;
  fcp: number | null;
  lcp: number | null;
  ttfb: number | null;
  timestamp: number;
}

// Performance observer for custom metrics
class PerformanceMonitor {
  private metrics: PerformanceMetrics = {
    cls: null,
    fid: null,
    fcp: null,
    lcp: null,
    ttfb: null,
    timestamp: Date.now()
  };

  private observers: PerformanceObserver[] = [];

  constructor() {
    this.initializeWebVitals();
    this.initializeCustomMetrics();
  }

  private async initializeWebVitals() {
    try {
      const { getCLS, getFID, getFCP, getLCP, getTTFB } = await loadWebVitals();
      
      // Core Web Vitals
      getCLS((metric) => {
        this.metrics.cls = metric.value;
        this.reportMetric('CLS', metric.value);
      });

      getFID((metric) => {
        this.metrics.fid = metric.value;
        this.reportMetric('FID', metric.value);
      });

      getFCP((metric) => {
        this.metrics.fcp = metric.value;
        this.reportMetric('FCP', metric.value);
      });

      getLCP((metric) => {
        this.metrics.lcp = metric.value;
        this.reportMetric('LCP', metric.value);
      });

      getTTFB((metric) => {
        this.metrics.ttfb = metric.value;
        this.reportMetric('TTFB', metric.value);
      });
    } catch (error) {
      console.warn('Failed to load web-vitals:', error);
    }
  }

  private initializeCustomMetrics() {
    if (typeof window === 'undefined' || !window.PerformanceObserver) {
      return;
    }

    // Long tasks observer
    try {
      const longTaskObserver = new PerformanceObserver((list) => {
        list.getEntries().forEach((entry) => {
          if (entry.duration > 50) {
            this.reportMetric('Long Task', entry.duration);
          }
        });
      });
      longTaskObserver.observe({ entryTypes: ['longtask'] });
      this.observers.push(longTaskObserver);
    } catch {
      console.warn('Long task observer not supported');
    }

    // Navigation timing observer
    try {
      const navigationObserver = new PerformanceObserver((list) => {
        list.getEntries().forEach((entry) => {
          if (entry.entryType === 'navigation') {
            const navEntry = entry as PerformanceNavigationTiming;
            this.reportMetric('DOM Content Loaded', navEntry.domContentLoadedEventEnd - navEntry.domContentLoadedEventStart);
            this.reportMetric('Load Complete', navEntry.loadEventEnd - navEntry.loadEventStart);
          }
        });
      });
      navigationObserver.observe({ entryTypes: ['navigation'] });
      this.observers.push(navigationObserver);
    } catch {
      console.warn('Navigation observer not supported');
    }

    // Resource timing observer
    try {
      const resourceObserver = new PerformanceObserver((list) => {
        list.getEntries().forEach((entry) => {
          if (entry.entryType === 'resource') {
            const resourceEntry = entry as PerformanceResourceTiming;
            if (resourceEntry.duration > 1000) {
              this.reportMetric('Slow Resource', resourceEntry.duration, {
                name: resourceEntry.name,
                type: resourceEntry.initiatorType
              });
            }
          }
        });
      });
      resourceObserver.observe({ entryTypes: ['resource'] });
      this.observers.push(resourceObserver);
    } catch {
      console.warn('Resource observer not supported');
    }
  }

  private reportMetric(name: string, value: number, extra?: Record<string, unknown>) {
    if (process.env.NODE_ENV === 'development') {
      console.log(`Performance Metric - ${name}:`, value, extra);
    }

    // In production, you would send this to your analytics service
    // Example: analytics.track('performance_metric', { name, value, ...extra });
  }

  // Method to get current metrics
  getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  // Method to measure custom operations
  measureOperation<T>(name: string, operation: () => T): T {
    const start = performance.now();
    const result = operation();
    const duration = performance.now() - start;
    this.reportMetric(`Custom Operation: ${name}`, duration);
    return result;
  }

  // Method to measure async operations
  async measureAsyncOperation<T>(name: string, operation: () => Promise<T>): Promise<T> {
    const start = performance.now();
    const result = await operation();
    const duration = performance.now() - start;
    this.reportMetric(`Async Operation: ${name}`, duration);
    return result;
  }

  // Cleanup method
  disconnect() {
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
  }
}

// Memory usage monitoring
export const getMemoryUsage = () => {
  if (typeof window !== 'undefined' && 'memory' in performance) {
    const memory = (performance as { memory: { usedJSHeapSize: number; totalJSHeapSize: number; jsHeapSizeLimit: number } }).memory;
    return {
      usedJSHeapSize: memory.usedJSHeapSize,
      totalJSHeapSize: memory.totalJSHeapSize,
      jsHeapSizeLimit: memory.jsHeapSizeLimit,
      usagePercentage: (memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100
    };
  }
  return null;
};

// Bundle size analyzer
export const analyzeBundleSize = () => {
  if (typeof window === 'undefined') return null;

  const scripts = Array.from(document.querySelectorAll('script[src]'));
  const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"]'));

  return {
    scriptCount: scripts.length,
    styleCount: styles.length,
    scripts: scripts.map(script => (script as HTMLScriptElement).src),
    styles: styles.map(style => (style as HTMLLinkElement).href)
  };
};

// Performance budget checker
export const checkPerformanceBudget = (metrics: PerformanceMetrics) => {
  const budgets = {
    lcp: 2500, // 2.5s
    fid: 100,  // 100ms
    cls: 0.1,  // 0.1
    fcp: 1800, // 1.8s
    ttfb: 800  // 800ms
  };

  const violations: string[] = [];

  if (metrics.lcp && metrics.lcp > budgets.lcp) {
    violations.push(`LCP: ${metrics.lcp}ms exceeds budget of ${budgets.lcp}ms`);
  }
  if (metrics.fid && metrics.fid > budgets.fid) {
    violations.push(`FID: ${metrics.fid}ms exceeds budget of ${budgets.fid}ms`);
  }
  if (metrics.cls && metrics.cls > budgets.cls) {
    violations.push(`CLS: ${metrics.cls} exceeds budget of ${budgets.cls}`);
  }
  if (metrics.fcp && metrics.fcp > budgets.fcp) {
    violations.push(`FCP: ${metrics.fcp}ms exceeds budget of ${budgets.fcp}ms`);
  }
  if (metrics.ttfb && metrics.ttfb > budgets.ttfb) {
    violations.push(`TTFB: ${metrics.ttfb}ms exceeds budget of ${budgets.ttfb}ms`);
  }

  return {
    passed: violations.length === 0,
    violations
  };
};

// Create singleton instance
export const performanceMonitor = new PerformanceMonitor();

// React hook for performance monitoring
export const usePerformanceMonitor = () => {
  const [metrics, setMetrics] = React.useState<PerformanceMetrics | null>(null);
  const [memoryUsage, setMemoryUsage] = React.useState<ReturnType<typeof getMemoryUsage>>(null);

  React.useEffect(() => {
    const initializeMonitoring = async () => {
      const updateMetrics = () => {
        setMetrics(performanceMonitor.getMetrics());
        setMemoryUsage(getMemoryUsage());
      };

      // Update metrics every 5 seconds
      const interval = setInterval(updateMetrics, 5000);
      updateMetrics(); // Initial update

      return () => {
        clearInterval(interval);
      };
    };

    const cleanup = initializeMonitoring();

    return () => {
      cleanup.then(cleanupFn => cleanupFn?.());
    };
  }, []);

  return {
    metrics,
    memoryUsage,
    measureOperation: performanceMonitor.measureOperation.bind(performanceMonitor),
    measureAsyncOperation: performanceMonitor.measureAsyncOperation.bind(performanceMonitor)
  };
};

// Performance decorator for class methods
export const performanceDecorator = (target: Record<string, unknown>, propertyName: string, descriptor: PropertyDescriptor) => {
  const method = descriptor.value;

  descriptor.value = function (...args: unknown[]) {
    return performanceMonitor.measureOperation(
      `${(target.constructor as { name: string }).name}.${propertyName}`,
      () => method.apply(this, args)
    );
  };

  return descriptor;
};

// Import React for the hook
import React from 'react';