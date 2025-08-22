import { useMutation, MutationHookOptions, DocumentNode } from '@apollo/client';
import { toast } from 'react-hot-toast';
import useErrorHandler from './useErrorHandler';

interface OptimisticMutationOptions<TData, TVariables> extends MutationHookOptions<TData, TVariables> {
  optimisticResponse?: (variables: TVariables) => TData;
  successMessage?: string;
  errorContext?: string;
  onOptimisticUpdate?: (data: TData) => void;
  onRollback?: (error: Error) => void;
}

export const useOptimisticMutation = <TData = unknown, TVariables = Record<string, unknown>>(
  mutation: DocumentNode,
  options: OptimisticMutationOptions<TData, TVariables> = {}
) => {
  const { handleError } = useErrorHandler();
  const {
    optimisticResponse,
    successMessage,
    errorContext,
    onOptimisticUpdate,
    onRollback,
    onCompleted,
    onError,
    ...mutationOptions
  } = options;

  const [mutate, mutationResult] = useMutation<TData, TVariables>(mutation, {
    ...mutationOptions,
    optimisticResponse: optimisticResponse ? (variables) => {
      const response = optimisticResponse(variables);
      onOptimisticUpdate?.(response);
      return response;
    } : undefined,
    onCompleted: (data) => {
      if (successMessage) {
        toast.success(successMessage);
      }
      onCompleted?.(data);
    },
    onError: (error) => {
      // Rollback optimistic update
      onRollback?.(error);
      
      // Handle error with context
      if (errorContext) {
        handleError(error, errorContext);
      } else {
        handleError(error);
      }
      
      onError?.(error);
    },
  });

  return [mutate, mutationResult] as const;
};

export default useOptimisticMutation;