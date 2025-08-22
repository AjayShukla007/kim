import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  text?: string;
}

const sizeClasses = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-8 w-8',
};

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  className,
  text,
}) => {
  return (
    <div className={cn('flex items-center justify-center animate-fade-in', className)}>
      <Loader2 className={cn('animate-spin text-blue-600 transition-all duration-300 ease-out', sizeClasses[size])} />
      {text && <span className="ml-2 text-sm text-gray-600 animate-slide-in-up">{text}</span>}
    </div>
  );
};

// Full page loading component
export const PageLoader: React.FC<{ text?: string }> = ({ text = 'Loading...' }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 animate-fade-in">
      <div className="text-center animate-scale-in">
        <LoadingSpinner size="lg" className="mb-4" />
        <p className="text-gray-600 text-lg animate-slide-in-up" style={{'--delay': '200ms'}}>{text}</p>
      </div>
    </div>
  );
};

// Inline loading component
export const InlineLoader: React.FC<{ text?: string }> = ({ text = 'Loading...' }) => {
  return (
    <div className="flex items-center justify-center py-8 animate-fade-in">
      <LoadingSpinner size="md" text={text} />
    </div>
  );
};

// Button loading state
export const ButtonLoader: React.FC = () => {
  return <LoadingSpinner size="sm" className="mr-2 animate-scale-in" />;
};

export default LoadingSpinner;