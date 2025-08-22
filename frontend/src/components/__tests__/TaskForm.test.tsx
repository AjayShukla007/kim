import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { render, createMockProject, createMockTask, userEvent } from '../../test/utils';
import { TaskForm } from '../TaskForm';
import { CREATE_TASK, UPDATE_TASK } from '../../graphql/mutations';
import { GET_PROJECTS } from '../../graphql/queries';

const mockProjects = [
  createMockProject({ id: '1', name: 'Project 1' }),
  createMockProject({ id: '2', name: 'Project 2' }),
];

const mockTask = createMockTask({
  id: '1',
  title: 'Existing Task',
  description: 'Existing description',
  status: 'IN_PROGRESS',
  priority: 'HIGH',
  dueDate: '2024-12-31',
  project: mockProjects[0],
});

const baseMocks = [
  {
    request: {
      query: GET_PROJECTS,
      variables: {},
    },
    result: {
      data: {
        projects: mockProjects,
      },
    },
  },
];

const createTaskMocks = [
  ...baseMocks,
  {
    request: {
      query: CREATE_TASK,
      variables: {
        input: {
          title: 'New Task',
          description: 'New task description',
          status: 'TODO',
          priority: 'MEDIUM',
          dueDate: '2024-12-31',
          projectId: '1',
        },
      },
    },
    result: {
      data: {
        createTask: {
          id: '2',
          title: 'New Task',
          description: 'New task description',
          status: 'TODO',
          priority: 'MEDIUM',
          dueDate: '2024-12-31',
          project: mockProjects[0],
        },
      },
    },
  },
];

const updateTaskMocks = [
  ...baseMocks,
  {
    request: {
      query: UPDATE_TASK,
      variables: {
        id: '1',
        input: {
          title: 'Updated Task',
          description: 'Updated description',
          status: 'COMPLETED',
          priority: 'LOW',
          dueDate: '2024-12-25',
          projectId: '2',
        },
      },
    },
    result: {
      data: {
        updateTask: {
          id: '1',
          title: 'Updated Task',
          description: 'Updated description',
          status: 'COMPLETED',
          priority: 'LOW',
          dueDate: '2024-12-25',
          project: mockProjects[1],
        },
      },
    },
  },
];

const mockOnSubmit = vi.fn();
const mockOnCancel = vi.fn();

describe('TaskForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Create Mode', () => {
    it('renders empty form for creating new task', async () => {
      render(
        <TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />,
        { mocks: baseMocks }
      );

      expect(screen.getByLabelText(/title/i)).toHaveValue('');
      expect(screen.getByLabelText(/description/i)).toHaveValue('');
      expect(screen.getByLabelText(/status/i)).toHaveValue('TODO');
      expect(screen.getByLabelText(/priority/i)).toHaveValue('MEDIUM');
      expect(screen.getByRole('button', { name: /create task/i })).toBeInTheDocument();
    });

    it('validates required fields', async () => {
      const user = userEvent.setup();
      render(
        <TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />,
        { mocks: baseMocks }
      );

      const submitButton = screen.getByRole('button', { name: /create task/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/title is required/i)).toBeInTheDocument();
        expect(screen.getByText(/project is required/i)).toBeInTheDocument();
      });

      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it('validates title length', async () => {
      const user = userEvent.setup();
      render(
        <TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />,
        { mocks: baseMocks }
      );

      const titleInput = screen.getByLabelText(/title/i);
      await user.type(titleInput, 'a');

      const submitButton = screen.getByRole('button', { name: /create task/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/title must be at least 3 characters/i)).toBeInTheDocument();
      });
    });

    it('validates due date is not in the past', async () => {
      const user = userEvent.setup();
      render(
        <TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />,
        { mocks: baseMocks }
      );

      const dueDateInput = screen.getByLabelText(/due date/i);
      await user.type(dueDateInput, '2020-01-01');

      const submitButton = screen.getByRole('button', { name: /create task/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/due date cannot be in the past/i)).toBeInTheDocument();
      });
    });

    it('submits form with valid data', async () => {
      const user = userEvent.setup();
      render(
        <TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />,
        { mocks: createTaskMocks }
      );

      // Wait for projects to load
      await waitFor(() => {
        expect(screen.getByText('Project 1')).toBeInTheDocument();
      });

      // Fill form
      await user.type(screen.getByLabelText(/title/i), 'New Task');
      await user.type(screen.getByLabelText(/description/i), 'New task description');
      await user.selectOptions(screen.getByLabelText(/project/i), '1');
      await user.selectOptions(screen.getByLabelText(/priority/i), 'MEDIUM');
      await user.type(screen.getByLabelText(/due date/i), '2024-12-31');

      const submitButton = screen.getByRole('button', { name: /create task/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith({
          title: 'New Task',
          description: 'New task description',
          status: 'TODO',
          priority: 'MEDIUM',
          dueDate: '2024-12-31',
          projectId: '1',
        });
      });
    });
  });

  describe('Edit Mode', () => {
    it('renders form with existing task data', async () => {
      render(
        <TaskForm 
          task={mockTask} 
          onSubmit={mockOnSubmit} 
          onCancel={mockOnCancel} 
        />,
        { mocks: baseMocks }
      );

      await waitFor(() => {
        expect(screen.getByDisplayValue('Existing Task')).toBeInTheDocument();
        expect(screen.getByDisplayValue('Existing description')).toBeInTheDocument();
        expect(screen.getByDisplayValue('IN_PROGRESS')).toBeInTheDocument();
        expect(screen.getByDisplayValue('HIGH')).toBeInTheDocument();
        expect(screen.getByDisplayValue('2024-12-31')).toBeInTheDocument();
      });

      expect(screen.getByRole('button', { name: /update task/i })).toBeInTheDocument();
    });

    it('updates task with modified data', async () => {
      const user = userEvent.setup();
      render(
        <TaskForm 
          task={mockTask} 
          onSubmit={mockOnSubmit} 
          onCancel={mockOnCancel} 
        />,
        { mocks: updateTaskMocks }
      );

      // Wait for form to load
      await waitFor(() => {
        expect(screen.getByDisplayValue('Existing Task')).toBeInTheDocument();
      });

      // Modify form data
      const titleInput = screen.getByLabelText(/title/i);
      await user.clear(titleInput);
      await user.type(titleInput, 'Updated Task');

      const descriptionInput = screen.getByLabelText(/description/i);
      await user.clear(descriptionInput);
      await user.type(descriptionInput, 'Updated description');

      await user.selectOptions(screen.getByLabelText(/status/i), 'COMPLETED');
      await user.selectOptions(screen.getByLabelText(/priority/i), 'LOW');
      await user.selectOptions(screen.getByLabelText(/project/i), '2');

      const dueDateInput = screen.getByLabelText(/due date/i);
      await user.clear(dueDateInput);
      await user.type(dueDateInput, '2024-12-25');

      const submitButton = screen.getByRole('button', { name: /update task/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith({
          title: 'Updated Task',
          description: 'Updated description',
          status: 'COMPLETED',
          priority: 'LOW',
          dueDate: '2024-12-25',
          projectId: '2',
        });
      });
    });
  });

  describe('Form Interactions', () => {
    it('calls onCancel when cancel button is clicked', async () => {
      const user = userEvent.setup();
      render(
        <TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />,
        { mocks: baseMocks }
      );

      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      await user.click(cancelButton);

      expect(mockOnCancel).toHaveBeenCalled();
    });

    it('shows loading state during submission', async () => {
      const user = userEvent.setup();
      const slowMocks = [
        ...baseMocks,
        {
          ...createTaskMocks[1],
          delay: 1000,
        },
      ];

      render(
        <TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />,
        { mocks: slowMocks }
      );

      // Fill required fields
      await user.type(screen.getByLabelText(/title/i), 'New Task');
      await user.selectOptions(screen.getByLabelText(/project/i), '1');

      const submitButton = screen.getByRole('button', { name: /create task/i });
      await user.click(submitButton);

      expect(screen.getByText(/creating.../i)).toBeInTheDocument();
      expect(submitButton).toBeDisabled();
    });

    it('handles form reset', async () => {
      const user = userEvent.setup();
      render(
        <TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />,
        { mocks: baseMocks }
      );

      // Fill form
      await user.type(screen.getByLabelText(/title/i), 'Test Task');
      await user.type(screen.getByLabelText(/description/i), 'Test description');

      // Reset form
      const resetButton = screen.getByRole('button', { name: /reset/i });
      await user.click(resetButton);

      expect(screen.getByLabelText(/title/i)).toHaveValue('');
      expect(screen.getByLabelText(/description/i)).toHaveValue('');
    });

    it('supports keyboard navigation', async () => {
      const user = userEvent.setup();
      render(
        <TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />,
        { mocks: baseMocks }
      );

      const titleInput = screen.getByLabelText(/title/i);
      titleInput.focus();

      // Tab through form fields
      await user.keyboard('{Tab}');
      expect(screen.getByLabelText(/description/i)).toHaveFocus();

      await user.keyboard('{Tab}');
      expect(screen.getByLabelText(/project/i)).toHaveFocus();

      await user.keyboard('{Tab}');
      expect(screen.getByLabelText(/status/i)).toHaveFocus();
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA labels and descriptions', async () => {
      render(
        <TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />,
        { mocks: baseMocks }
      );

      expect(screen.getByLabelText(/title/i)).toHaveAttribute('aria-required', 'true');
      expect(screen.getByLabelText(/project/i)).toHaveAttribute('aria-required', 'true');
      
      const form = screen.getByRole('form');
      expect(form).toHaveAttribute('aria-label', 'Task form');
    });

    it('announces validation errors to screen readers', async () => {
      const user = userEvent.setup();
      render(
        <TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />,
        { mocks: baseMocks }
      );

      const submitButton = screen.getByRole('button', { name: /create task/i });
      await user.click(submitButton);

      await waitFor(() => {
        const titleError = screen.getByText(/title is required/i);
        expect(titleError).toHaveAttribute('role', 'alert');
        expect(titleError).toHaveAttribute('aria-live', 'polite');
      });
    });
  });
});