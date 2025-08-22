import React from 'react';

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
  className?: string;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({ 
  message, 
  onRetry, 
  className = '' 
}) => {
  return (
    <div className={`rounded-md bg-red-50 p-4 animate-slide-in-up border-l-4 border-red-400 hover-lift ${className}`}>
      <div className="flex">
        <div className="flex-shrink-0 animate-bounce-in">
          <svg className="h-5 w-5 text-red-400 transition-colors duration-200" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
        </div>
        <div className="ml-3 animate-slide-in-up" style={{'--delay': '100ms'}}>
          <h3 className="text-sm font-medium text-red-800">
            Something went wrong
          </h3>
          <div className="mt-2 text-sm text-red-700 animate-fade-in" style={{'--delay': '200ms'}}>
            <p>{message}</p>
          </div>
          {onRetry && (
            <div className="mt-4 animate-slide-in-up" style={{'--delay': '300ms'}}>
              <button
                onClick={onRetry}
                className="bg-red-100 px-2 py-1.5 rounded-md text-sm font-medium text-red-800 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all duration-200 ease-out hover:scale-105 hover-lift"
              >
                Try again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ErrorMessage;