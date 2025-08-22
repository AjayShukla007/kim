import React, { Suspense, ComponentType, LazyExoticComponent } from 'react';
import LoadingSpinner from '../components/LoadingSpinner';

// Generic lazy loading wrapper with error boundary
interface LazyWrapperProps {
  fallback?: React.ReactNode;
  errorFallback?: React.ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

class LazyErrorBoundary extends React.Component<
  LazyWrapperProps & { children: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: LazyWrapperProps & { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Lazy loading error:', error, errorInfo);
    this.props.onError?.(error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.errorFallback || (
          <div className="flex flex-col items-center justify-center min-h-[400px] p-8">
            <div className="text-red-500 text-xl mb-4">⚠️ Failed to load component</div>
            <p className="text-gray-600 mb-4">Something went wrong while loading this page.</p>
            <button
              onClick={() => this.setState({ hasError: false, error: undefined })}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
            >
              Try Again
            </button>
          </div>
        )
      );
    }

    return this.props.children;
  }
}

// Enhanced lazy loading wrapper
export const createLazyComponent = <T extends ComponentType<unknown>>(
  importFunc: () => Promise<{ default: T }>,
  options: LazyWrapperProps = {}
): LazyExoticComponent<T> => {
  const LazyComponent = React.lazy(importFunc);

  const WrappedComponent = React.forwardRef<unknown, React.ComponentProps<T>>((props, ref) => (
    <LazyErrorBoundary {...options}>
      <Suspense fallback={options.fallback || <LoadingSpinner />}>
        <LazyComponent {...props} ref={ref} />
      </Suspense>
    </LazyErrorBoundary>
  ));

  WrappedComponent.displayName = `Lazy(${LazyComponent.displayName || 'Component'})`;

  return WrappedComponent as LazyExoticComponent<T>;
};

// Preload utility for better UX
const preloadedComponents = new Set<string>();

export const preloadComponent = (importFunc: () => Promise<unknown>, key: string) => {
  if (preloadedComponents.has(key)) {
    return;
  }

  preloadedComponents.add(key);
  
  // Preload on idle or after a delay
  if ('requestIdleCallback' in window) {
    requestIdleCallback(() => {
      importFunc().catch(console.error);
    });
  } else {
    setTimeout(() => {
      importFunc().catch(console.error);
    }, 100);
  }
};

// Hook for intersection-based lazy loading
export const useIntersectionLazyLoad = (
  ref: React.RefObject<Element>,
  importFunc: () => Promise<unknown>,
  key: string,
  options: IntersectionObserverInit = {}
) => {
  React.useEffect(() => {
    const element = ref.current;
    if (!element || preloadedComponents.has(key)) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            preloadComponent(importFunc, key);
            observer.unobserve(element);
          }
        });
      },
      {
        rootMargin: '50px',
        threshold: 0.1,
        ...options
      }
    );

    observer.observe(element);

    return () => {
      observer.unobserve(element);
    };
  }, [ref, importFunc, key, options]);
};

// Route-based preloading
export const useRoutePreloading = () => {
  React.useEffect(() => {
    const handleMouseEnter = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target) return;
      
      const link = target.closest('a[href]') as HTMLAnchorElement;
      
      if (link && link.href) {
        const pathname = new URL(link.href).pathname;
        
        // Preload based on route
        switch (pathname) {
          case '/dashboard':
            preloadComponent(() => import('../pages/Dashboard'), 'dashboard');
            break;
          case '/projects':
            preloadComponent(() => import('../pages/ProjectDetail'), 'project-detail');
            break;
          case '/tasks':
            preloadComponent(() => import('../pages/TaskDetail'), 'task-detail');
            break;
        }
      }
    };

    document.addEventListener('mouseenter', handleMouseEnter, true);
    
    return () => {
      document.removeEventListener('mouseenter', handleMouseEnter, true);
    };
  }, []);
};

// Image lazy loading component
interface LazyImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  placeholder?: string;
  className?: string;
  onLoad?: () => void;
  onError?: () => void;
}

export const LazyImage: React.FC<LazyImageProps> = ({
  src,
  alt,
  placeholder = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkxvYWRpbmcuLi48L3RleHQ+PC9zdmc+',
  className = '',
  onLoad,
  onError,
  ...props
}) => {
  const [isLoaded, setIsLoaded] = React.useState(false);
  const [hasError, setHasError] = React.useState(false);
  const [isInView, setIsInView] = React.useState(false);
  const imgRef = React.useRef<HTMLImageElement>(null);

  // Intersection observer for lazy loading
  React.useEffect(() => {
    const img = imgRef.current;
    if (!img) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observer.unobserve(img);
          }
        });
      },
      {
        rootMargin: '50px',
        threshold: 0.1
      }
    );

    observer.observe(img);

    return () => {
      observer.unobserve(img);
    };
  }, []);

  const handleLoad = () => {
    setIsLoaded(true);
    onLoad?.();
  };

  const handleError = () => {
    setHasError(true);
    onError?.();
  };

  return (
    <img
      ref={imgRef}
      src={isInView ? (hasError ? placeholder : src) : placeholder}
      alt={alt}
      className={`transition-opacity duration-300 ${
        isLoaded ? 'opacity-100' : 'opacity-70'
      } ${className}`}
      onLoad={handleLoad}
      onError={handleError}
      loading="lazy"
      {...props}
    />
  );
};

// Bundle splitting utilities
export const createChunkName = (name: string) => {
  return `/* webpackChunkName: "${name}" */`;
};

// Performance-aware lazy loading
export const createPerformantLazyComponent = <T extends ComponentType<unknown>>(
  importFunc: () => Promise<{ default: T }>,
  chunkName: string,
  options: LazyWrapperProps & {
    preload?: boolean;
    priority?: 'high' | 'low';
  } = {}
): LazyExoticComponent<T> => {
  const { preload = false, priority = 'low', ...wrapperOptions } = options;

  // Preload if specified
  if (preload) {
    if (priority === 'high') {
      // Preload immediately
      importFunc().catch(console.error);
    } else {
      // Preload on idle
      preloadComponent(importFunc, chunkName);
    }
  }

  return createLazyComponent(importFunc, wrapperOptions);
};

// Resource hints utility
export const addResourceHints = (urls: string[], rel: 'preload' | 'prefetch' = 'prefetch') => {
  urls.forEach(url => {
    const link = document.createElement('link');
    link.rel = rel;
    link.href = url;
    if (rel === 'preload') {
      link.as = 'script';
    }
    document.head.appendChild(link);
  });
};

export default {
  createLazyComponent,
  preloadComponent,
  useIntersectionLazyLoad,
  useRoutePreloading,
  LazyImage,
  createPerformantLazyComponent,
  addResourceHints
};