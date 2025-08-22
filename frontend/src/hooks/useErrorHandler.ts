import { useCallback } from 'react';
import { ApolloError } from '@apollo/client';
import { toast } from 'react-hot-toast';

export interface ErrorDetails {
  message: string;
  code?: string;
  field?: string;
}

export const useErrorHandler = () => {
  const handleError = useCallback((error: unknown, context?: string) => {
    console.error(`Error in ${context || 'application'}:`, error);

    if (error instanceof ApolloError) {
      handleApolloError(error);
    } else if (error instanceof Error) {
      handleGenericError(error);
    } else {
      handleUnknownError(error);
    }
  }, []);

  const handleApolloError = useCallback((error: ApolloError) => {
    // Handle network errors
    if (error.networkError) {
      if ('statusCode' in error.networkError) {
        const statusCode = (error.networkError as { statusCode: number }).statusCode;
        switch (statusCode) {
          case 401:
            toast.error('Authentication required. Please log in.');
            // In a real app, redirect to login
            break;
          case 403:
            toast.error('You do not have permission to perform this action.');
            break;
          case 404:
            toast.error('The requested resource was not found.');
            break;
          case 500:
            toast.error('Server error. Please try again later.');
            break;
          default:
            toast.error('Network error. Please check your connection.');
        }
      } else {
        toast.error('Network error. Please check your connection.');
      }
    }

    // Handle GraphQL errors
    if (error.graphQLErrors && error.graphQLErrors.length > 0) {
      error.graphQLErrors.forEach((gqlError) => {
        const message = gqlError.message || 'An error occurred';
        const code = gqlError.extensions?.code as string;
        
        switch (code) {
          case 'VALIDATION_ERROR':
            toast.error(`Validation error: ${message}`);
            break;
          case 'PERMISSION_DENIED':
            toast.error('You do not have permission to perform this action.');
            break;
          case 'NOT_FOUND':
            toast.error('The requested item was not found.');
            break;
          case 'DUPLICATE_ERROR':
            toast.error('This item already exists.');
            break;
          default:
            toast.error(message);
        }
      });
    }

    // If no specific errors were handled, show a generic message
    if (!error.networkError && (!error.graphQLErrors || error.graphQLErrors.length === 0)) {
      toast.error('An unexpected error occurred. Please try again.');
    }
  }, []);

  const handleGenericError = useCallback((error: Error) => {
    // Handle specific error types
    if (error.name === 'ValidationError') {
      toast.error(`Validation error: ${error.message}`);
    } else if (error.name === 'NetworkError') {
      toast.error('Network error. Please check your connection.');
    } else {
      toast.error(error.message || 'An unexpected error occurred.');
    }
  }, []);

  const handleUnknownError = useCallback((error: unknown) => {
    console.error('Unknown error type:', error);
    toast.error('An unexpected error occurred. Please try again.');
  }, []);

  const handleFormError = useCallback((error: unknown, fieldName?: string) => {
    if (error instanceof ApolloError && error.graphQLErrors) {
      const fieldErrors = error.graphQLErrors
        .filter(err => err.extensions?.field === fieldName)
        .map(err => err.message);
      
      if (fieldErrors.length > 0) {
        return fieldErrors;
      }
    }
    
    handleError(error, `form field: ${fieldName}`);
    return [];
  }, [handleError]);

  const createErrorHandler = useCallback((context: string) => {
    return (error: unknown) => handleError(error, context);
  }, [handleError]);

  return {
    handleError,
    handleApolloError,
    handleGenericError,
    handleFormError,
    createErrorHandler,
  };
};

export default useErrorHandler;