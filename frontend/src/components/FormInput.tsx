import React from 'react';
import { AlertCircle, CheckCircle } from 'lucide-react';
import { cn } from '../lib/utils';

interface FormInputProps {
  label: string;
  name: string;
  type?: 'text' | 'email' | 'password' | 'textarea' | 'select' | 'date' | 'datetime-local';
  value: string;
  onChange: (name: string, value: string) => void;
  onBlur: (name: string) => void;
  error?: string;
  touched?: boolean;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  options?: { value: string; label: string }[];
  rows?: number;
  className?: string;
  helpText?: string;
  ariaDescribedBy?: string;
  autoComplete?: string;
}

export const FormInput: React.FC<FormInputProps> = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  onBlur,
  error,
  touched,
  placeholder,
  required,
  disabled,
  options,
  rows = 3,
  className,
  helpText,
  ariaDescribedBy,
  autoComplete,
}) => {
  const hasError = touched && error;
  const isValid = touched && !error && value;
  const errorId = `${name}-error`;
  const helpTextId = ariaDescribedBy || `${name}-help`;

  const getAriaDescribedBy = () => {
    const ids = [];
    if (hasError) ids.push(errorId);
    if (ariaDescribedBy || helpText) ids.push(helpTextId);
    return ids.length > 0 ? ids.join(' ') : undefined;
  };

  const baseInputClasses = cn(
    'w-full px-3 py-2 border rounded-md shadow-sm transition-all duration-300 ease-out',
    'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:scale-105 hover:shadow-md',
    'transform-gpu will-change-transform',
    {
      'border-gray-300 focus:border-blue-500 focus:ring-blue-500 hover:border-gray-400': !hasError && !isValid,
      'border-red-300 focus:border-red-500 focus:ring-red-500 bg-red-50 animate-bounce-in': hasError,
      'border-green-300 focus:border-green-500 focus:ring-green-500 bg-green-50 animate-scale-in': isValid,
      'bg-gray-100 cursor-not-allowed opacity-60': disabled,
    }
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    onChange(name, e.target.value);
  };

  const handleBlur = () => {
    onBlur(name);
  };

  const renderInput = () => {
    switch (type) {
      case 'textarea':
        return (
          <textarea
            id={name}
            name={name}
            value={value}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder={placeholder}
            disabled={disabled}
            rows={rows}
            className={baseInputClasses}
            aria-describedby={getAriaDescribedBy()}
            aria-invalid={hasError ? 'true' : 'false'}
            autoComplete={autoComplete}
          />
        );
      
      case 'select':
        return (
          <select
            id={name}
            name={name}
            value={value}
            onChange={handleChange}
            onBlur={handleBlur}
            disabled={disabled}
            className={baseInputClasses}
            aria-describedby={getAriaDescribedBy()}
            aria-invalid={hasError ? 'true' : 'false'}
          >
            <option value="">{placeholder || 'Select an option'}</option>
            {options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );
      
      default:
        return (
          <input
            type={type}
            id={name}
            name={name}
            value={value}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder={placeholder}
            disabled={disabled}
            className={baseInputClasses}
            aria-describedby={getAriaDescribedBy()}
            aria-invalid={hasError ? 'true' : 'false'}
            autoComplete={autoComplete}
          />
        );
    }
  };

  return (
    <div className={cn('space-y-1 animate-fade-in', className)}>
      <label htmlFor={name} className="block text-sm font-medium text-gray-700 transition-colors duration-200 hover:text-gray-900">
        {label}
        {required && (
          <span className="text-red-500 ml-1 animate-pulse" aria-label="required">
            *
          </span>
        )}
      </label>
      
      <div className="relative group">
        {renderInput()}
        
        {/* Validation icons */}
        {touched && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            {hasError ? (
              <AlertCircle className="h-5 w-5 text-red-500 animate-bounce-in" aria-hidden="true" />
            ) : isValid ? (
              <CheckCircle className="h-5 w-5 text-green-500 animate-scale-in" aria-hidden="true" />
            ) : null}
          </div>
        )}
        
        {/* Focus indicator */}
        <div className="absolute inset-0 rounded-md border-2 border-transparent group-focus-within:border-blue-200 transition-colors duration-200 pointer-events-none" />
      </div>
      
      {/* Help text */}
      {helpText && !hasError && (
        <p id={`${name}-help`} className="text-sm text-gray-500 animate-fade-in transition-opacity duration-200">
          {helpText}
        </p>
      )}
      
      {/* Error message */}
      {hasError && (
        <p 
          id={errorId}
          className="text-sm text-red-600 animate-slide-in-up flex items-center gap-1" 
          role="alert"
          aria-live="polite"
        >
          <AlertCircle className="h-4 w-4 animate-bounce" />
          {error}
        </p>
      )}
    </div>
  );
};

export default FormInput;