import React from 'react';
import { X } from 'lucide-react';
import { CREATE_TASK } from '../graphql/mutations';
import { GET_PROJECT } from '../graphql/queries';
import FormInput from './FormInput';
import { ButtonLoader } from './LoadingSpinner';
import useFormValidation from '../hooks/useFormValidation';
import useOptimisticMutation from '../hooks/useOptimisticMutation';
import { useAccessibility } from '../hooks/useAccessibility';
import { generateId } from '../lib/utils';
interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
}

const CreateTaskModal: React.FC<CreateTaskModalProps> = ({ isOpen, onClose, projectId }) => {
  const { focusRef, announceLiveRegion, handleKeyDown, setFocusTrap } = useAccessibility({
    autoFocus: true,
    trapFocus: true,
    restoreFocus: true,
    announceChanges: true
  });
  
  const {
    values,
    errors,
    touched,
    isValid,
    isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit,
    resetForm,
  } = useFormValidation(
    {
      title: '',
      description: '',
      status: 'TODO',
      assigneeEmail: '',
      dueDate: '',
    },
    {
      title: {
        required: true,
        minLength: 3,
        maxLength: 200,
      },
      description: {
        maxLength: 1000,
      },
      status: {
        required: true,
      },
      assigneeEmail: {
        email: true,
      },
      dueDate: {
        custom: (value) => {
          if (value && new Date(value) < new Date()) {
            return 'Due date cannot be in the past';
          }
          return null;
        },
      },
    }
  );

  const [createTask] = useOptimisticMutation(CREATE_TASK, {
    optimisticResponse: (variables) => ({
      createTask: {
        __typename: 'CreateTaskPayload',
        success: true,
        task: {
          __typename: 'Task',
          id: generateId(),
          title: variables.input.title,
          description: variables.input.description || '',
          status: variables.input.status,
          assigneeEmail: variables.input.assigneeEmail || null,
          dueDate: variables.input.dueDate || null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          project: {
            __typename: 'Project',
            id: projectId,
          },
          comments: [],
        },
        errors: null,
      },
    }),
    update: (cache, { data }) => {
      if (data?.createTask?.success && data.createTask.task) {
        // Update the project detail cache
        const existingProject = cache.readQuery<{ project: { id: string; tasks: unknown[] } }>({
          query: GET_PROJECT,
          variables: { id: projectId },
        });

        if (existingProject) {
          cache.writeQuery({
            query: GET_PROJECT,
            variables: { id: projectId },
            data: {
              ...existingProject,
              project: {
                ...existingProject.project,
                tasks: [...(existingProject.project.tasks || []), data.createTask.task],
              },
            },
          });
        }
      }
    },
    successMessage: 'Task created successfully!',
    errorContext: 'creating task',
    onCompleted: () => {
      resetForm();
      onClose();
    },
  });

  const onSubmit = async () => {
    if (!isValid) {
      announceLiveRegion('Form has validation errors. Please review and correct them.', 'assertive');
      return;
    }
    
    await createTask({
      variables: {
        input: {
          title: values.title,
          description: values.description,
          status: values.status,
          assigneeEmail: values.assigneeEmail || null,
          dueDate: values.dueDate || null,
          projectId,
        },
      },
    });
    
    announceLiveRegion('Task created successfully');
  };

  const handleClose = () => {
    resetForm();
    onClose();
    announceLiveRegion('Create task dialog closed');
  };

  // Handle accessibility setup
  React.useEffect(() => {
    if (isOpen) {
      setFocusTrap(true);
      announceLiveRegion('Create task dialog opened');
    } else {
      setFocusTrap(false);
    }
  }, [isOpen, setFocusTrap, announceLiveRegion]);

  // Handle escape key
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (isOpen && e.key === 'Escape') {
        handleClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 overflow-y-auto animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-task-title"
      aria-describedby="create-task-description"
    >
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity duration-300 ease-out" aria-hidden="true">
          <div className="absolute inset-0 bg-gray-500 opacity-75 animate-fade-in" onClick={handleClose}></div>
        </div>

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div 
          ref={focusRef}
          className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all duration-300 ease-out animate-scale-in sm:my-8 sm:align-middle sm:max-w-lg sm:w-full hover-lift"
          onKeyDown={handleKeyDown}
        >
          <div className="flex items-center justify-between p-6 border-b animate-slide-in-up" style={{'--delay': '100ms'}}>
            <h3 id="create-task-title" className="text-lg font-medium text-gray-900">Create New Task</h3>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 transition-all duration-200 ease-out hover:scale-110 hover:rotate-90"
              disabled={isSubmitting}
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <p id="create-task-description" className="sr-only">
            Fill out the form below to create a new task for this project.
          </p>
          
          <div className="p-6 animate-slide-in-up" style={{'--delay': '200ms'}}>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 stagger-children" style={{'--stagger-delay': '50ms'}}>
              <FormInput
                label="Title"
                name="title"
                type="text"
                value={values.title}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.title}
                touched={touched.title}
                placeholder="Enter task title"
                required
                helpText="A clear, descriptive title for the task"
              />

              <FormInput
                label="Description"
                name="description"
                type="textarea"
                value={values.description}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.description}
                touched={touched.description}
                placeholder="Describe the task in detail"
                rows={4}
                helpText="Optional detailed description of what needs to be done"
              />

              <FormInput
                label="Status"
                name="status"
                type="select"
                value={values.status}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.status}
                touched={touched.status}
                required
                options={[
                  { value: 'TODO', label: 'To Do' },
                  { value: 'IN_PROGRESS', label: 'In Progress' },
                  { value: 'DONE', label: 'Done' },
                ]}
                helpText="Current status of the task"
              />

              <FormInput
                label="Assignee Email"
                name="assigneeEmail"
                type="email"
                value={values.assigneeEmail}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.assigneeEmail}
                touched={touched.assigneeEmail}
                placeholder="assignee@example.com"
                helpText="Email of the person responsible for this task"
              />

              <FormInput
                label="Due Date"
                name="dueDate"
                type="datetime-local"
                value={values.dueDate}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.dueDate}
                touched={touched.dueDate}
                helpText="When this task should be completed"
              />

              <div className="flex justify-end space-x-3 pt-4 animate-slide-in-up" style={{'--delay': '300ms'}}>
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 transition-all duration-200 ease-out hover:scale-105 hover-lift"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !isValid}
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 ease-out hover:scale-105 hover-lift"
                >
                  {isSubmitting && <ButtonLoader />}
                  {isSubmitting ? 'Creating...' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateTaskModal;