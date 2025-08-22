import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { render, createMockProject, userEvent } from '../../test/utils';
import { App } from '../../App';
import { GET_PROJECTS, GET_PROJECT } from '../../graphql/queries';
import { CREATE_PROJECT, UPDATE_PROJECT, DELETE_PROJECT } from '../../graphql/mutations';
const mockProjects = [
  createMockProject({ id: '1', name: 'Project Alpha', status: 'ACTIVE' }),
  createMockProject({ id: '2', name: 'Project Beta', status: 'COMPLETED' }),
];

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

const createProjectMocks = [
  ...baseMocks,
  {
    request: {
      query: CREATE_PROJECT,
      variables: {
        input: {
          name: 'New Project',
          description: 'A brand new project',
          status: 'ACTIVE',
        },
      },
    },
    result: {
      data: {
        createProject: {
          id: '3',
          name: 'New Project',
          description: 'A brand new project',
          status: 'ACTIVE',
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z',
          tasks: [],
        },
      },
    },
  },
  {
    request: {
      query: GET_PROJECTS,
      variables: {},
    },
    result: {
      data: {
        projects: [
          ...mockProjects,
          {
            id: '3',
            name: 'New Project',
            description: 'A brand new project',
            status: 'ACTIVE',
            createdAt: '2024-01-01T00:00:00Z',
            updatedAt: '2024-01-01T00:00:00Z',
            tasks: [],
          },
        ],
      },
    },
  },
];

const updateProjectMocks = [
  ...baseMocks,
  {
    request: {
      query: GET_PROJECT,
      variables: { id: '1' },
    },
    result: {
      data: {
        project: mockProjects[0],
      },
    },
  },
  {
    request: {
      query: UPDATE_PROJECT,
      variables: {
        id: '1',
        input: {
          name: 'Updated Project Alpha',
          description: 'Updated description',
          status: 'ON_HOLD',
        },
      },
    },
    result: {
      data: {
        updateProject: {
          ...mockProjects[0],
          name: 'Updated Project Alpha',
          description: 'Updated description',
          status: 'ON_HOLD',
        },
      },
    },
  },
];

const deleteProjectMocks = [
  ...baseMocks,
  {
    request: {
      query: DELETE_PROJECT,
      variables: { id: '1' },
    },
    result: {
      data: {
        deleteProject: {
          success: true,
          message: 'Project deleted successfully',
        },
      },
    },
  },
  {
    request: {
      query: GET_PROJECTS,
      variables: {},
    },
    result: {
      data: {
        projects: [mockProjects[1]],
      },
    },
  },
];

describe('Project Management Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock window.location for navigation tests
    Object.defineProperty(window, 'location', {
      value: {
        pathname: '/',
        search: '',
        hash: '',
        href: 'http://localhost:3000/',
      },
      writable: true,
    });
  });

  describe('Project List and Navigation', () => {
    it('displays projects list and allows navigation', async () => {
      render(<App />, { mocks: baseMocks, initialEntries: ['/projects'] });

      // Wait for projects to load
      await waitFor(() => {
        expect(screen.getByText('Project Alpha')).toBeInTheDocument();
        expect(screen.getByText('Project Beta')).toBeInTheDocument();
      });

      // Check project status display
      expect(screen.getByText('ACTIVE')).toBeInTheDocument();
      expect(screen.getByText('COMPLETED')).toBeInTheDocument();
    });

    it('filters projects by status', async () => {
      const user = userEvent.setup();
      render(<App />, { mocks: baseMocks, initialEntries: ['/projects'] });

      await waitFor(() => {
        expect(screen.getByText('Project Alpha')).toBeInTheDocument();
      });

      // Filter by ACTIVE status
      const statusFilter = screen.getByLabelText(/filter by status/i);
      await user.selectOptions(statusFilter, 'ACTIVE');

      // Should show only active projects
      expect(screen.getByText('Project Alpha')).toBeInTheDocument();
      expect(screen.queryByText('Project Beta')).not.toBeInTheDocument();
    });

    it('searches projects by name', async () => {
      const user = userEvent.setup();
      render(<App />, { mocks: baseMocks, initialEntries: ['/projects'] });

      await waitFor(() => {
        expect(screen.getByText('Project Alpha')).toBeInTheDocument();
      });

      // Search for specific project
      const searchInput = screen.getByPlaceholderText(/search projects/i);
      await user.type(searchInput, 'Alpha');

      // Should show only matching projects
      expect(screen.getByText('Project Alpha')).toBeInTheDocument();
      expect(screen.queryByText('Project Beta')).not.toBeInTheDocument();
    });
  });

  describe('Project Creation Flow', () => {
    it('creates a new project successfully', async () => {
      const user = userEvent.setup();
      render(<App />, { mocks: createProjectMocks, initialEntries: ['/projects'] });

      // Wait for page to load
      await waitFor(() => {
        expect(screen.getByText('Project Alpha')).toBeInTheDocument();
      });

      // Click create project button
      const createButton = screen.getByRole('button', { name: /create project/i });
      await user.click(createButton);

      // Fill out the form
      const nameInput = screen.getByLabelText(/project name/i);
      const descriptionInput = screen.getByLabelText(/description/i);
      const statusSelect = screen.getByLabelText(/status/i);

      await user.type(nameInput, 'New Project');
      await user.type(descriptionInput, 'A brand new project');
      await user.selectOptions(statusSelect, 'ACTIVE');

      // Submit the form
      const submitButton = screen.getByRole('button', { name: /create/i });
      await user.click(submitButton);

      // Wait for success message and updated list
      await waitFor(() => {
        expect(screen.getByText(/project created successfully/i)).toBeInTheDocument();
      });

      // Verify new project appears in list
      await waitFor(() => {
        expect(screen.getByText('New Project')).toBeInTheDocument();
      });
    });

    it('validates form fields during creation', async () => {
      const user = userEvent.setup();
      render(<App />, { mocks: baseMocks, initialEntries: ['/projects'] });

      await waitFor(() => {
        expect(screen.getByText('Project Alpha')).toBeInTheDocument();
      });

      // Click create project button
      const createButton = screen.getByRole('button', { name: /create project/i });
      await user.click(createButton);

      // Try to submit empty form
      const submitButton = screen.getByRole('button', { name: /create/i });
      await user.click(submitButton);

      // Check for validation errors
      await waitFor(() => {
        expect(screen.getByText(/project name is required/i)).toBeInTheDocument();
      });
    });
  });

  describe('Project Update Flow', () => {
    it('updates an existing project successfully', async () => {
      const user = userEvent.setup();
      render(<App />, { mocks: updateProjectMocks, initialEntries: ['/projects/1/edit'] });

      // Wait for form to load with existing data
      await waitFor(() => {
        expect(screen.getByDisplayValue('Project Alpha')).toBeInTheDocument();
      });

      // Update form fields
      const nameInput = screen.getByLabelText(/project name/i);
      const descriptionInput = screen.getByLabelText(/description/i);
      const statusSelect = screen.getByLabelText(/status/i);

      await user.clear(nameInput);
      await user.type(nameInput, 'Updated Project Alpha');
      await user.clear(descriptionInput);
      await user.type(descriptionInput, 'Updated description');
      await user.selectOptions(statusSelect, 'ON_HOLD');

      // Submit the form
      const submitButton = screen.getByRole('button', { name: /update/i });
      await user.click(submitButton);

      // Wait for success message
      await waitFor(() => {
        expect(screen.getByText(/project updated successfully/i)).toBeInTheDocument();
      });
    });
  });

  describe('Project Deletion Flow', () => {
    it('deletes a project with confirmation', async () => {
      const user = userEvent.setup();
      render(<App />, { mocks: deleteProjectMocks, initialEntries: ['/projects'] });

      await waitFor(() => {
        expect(screen.getByText('Project Alpha')).toBeInTheDocument();
      });

      // Click delete button for first project
      const deleteButtons = screen.getAllByLabelText(/delete project/i);
      await user.click(deleteButtons[0]);

      // Confirm deletion in modal
      const confirmButton = screen.getByRole('button', { name: /confirm/i });
      await user.click(confirmButton);

      // Wait for success message
      await waitFor(() => {
        expect(screen.getByText(/project deleted successfully/i)).toBeInTheDocument();
      });

      // Verify project is removed from list
      await waitFor(() => {
        expect(screen.queryByText('Project Alpha')).not.toBeInTheDocument();
        expect(screen.getByText('Project Beta')).toBeInTheDocument();
      });
    });

    it('cancels deletion when user clicks cancel', async () => {
      const user = userEvent.setup();
      render(<App />, { mocks: baseMocks, initialEntries: ['/projects'] });

      await waitFor(() => {
        expect(screen.getByText('Project Alpha')).toBeInTheDocument();
      });

      // Click delete button
      const deleteButtons = screen.getAllByLabelText(/delete project/i);
      await user.click(deleteButtons[0]);

      // Cancel deletion in modal
      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      await user.click(cancelButton);

      // Verify project is still in list
      expect(screen.getByText('Project Alpha')).toBeInTheDocument();
    });
  });

  describe('Error Handling', () => {
    it('handles network errors gracefully', async () => {
      const errorMocks = [
        {
          request: {
            query: GET_PROJECTS,
            variables: {},
          },
          error: new Error('Network error'),
        },
      ];

      render(<App />, { mocks: errorMocks, initialEntries: ['/projects'] });

      await waitFor(() => {
        expect(screen.getByText(/failed to load projects/i)).toBeInTheDocument();
      });

      // Should show retry button
      expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
    });

    it('handles creation errors gracefully', async () => {
      const user = userEvent.setup();
      const errorMocks = [
        ...baseMocks,
        {
          request: {
            query: CREATE_PROJECT,
            variables: {
              input: {
                name: 'New Project',
                description: 'A brand new project',
                status: 'ACTIVE',
              },
            },
          },
          error: new Error('Failed to create project'),
        },
      ];

      render(<App />, { mocks: errorMocks, initialEntries: ['/projects'] });

      await waitFor(() => {
        expect(screen.getByText('Project Alpha')).toBeInTheDocument();
      });

      // Try to create project
      const createButton = screen.getByRole('button', { name: /create project/i });
      await user.click(createButton);

      const nameInput = screen.getByLabelText(/project name/i);
      await user.type(nameInput, 'New Project');

      const submitButton = screen.getByRole('button', { name: /create/i });
      await user.click(submitButton);

      // Should show error message
      await waitFor(() => {
        expect(screen.getByText(/failed to create project/i)).toBeInTheDocument();
      });
    });
  });

  describe('Loading States', () => {
    it('shows loading spinner while fetching projects', async () => {
      const loadingMocks = [
        {
          request: {
            query: GET_PROJECTS,
            variables: {},
          },
          delay: 1000,
          result: {
            data: {
              projects: mockProjects,
            },
          },
        },
      ];

      render(<App />, { mocks: loadingMocks, initialEntries: ['/projects'] });

      expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
    });

    it('shows loading state during form submission', async () => {
      const user = userEvent.setup();
      const slowMocks = [
        ...baseMocks,
        {
          ...createProjectMocks[1],
          delay: 1000,
        },
      ];

      render(<App />, { mocks: slowMocks, initialEntries: ['/projects'] });

      await waitFor(() => {
        expect(screen.getByText('Project Alpha')).toBeInTheDocument();
      });

      const createButton = screen.getByRole('button', { name: /create project/i });
      await user.click(createButton);

      const nameInput = screen.getByLabelText(/project name/i);
      await user.type(nameInput, 'New Project');

      const submitButton = screen.getByRole('button', { name: /create/i });
      await user.click(submitButton);

      expect(screen.getByText(/creating.../i)).toBeInTheDocument();
      expect(submitButton).toBeDisabled();
    });
  });

  describe('Accessibility', () => {
    it('supports keyboard navigation', async () => {
      const user = userEvent.setup();
      render(<App />, { mocks: baseMocks, initialEntries: ['/projects'] });

      await waitFor(() => {
        expect(screen.getByText('Project Alpha')).toBeInTheDocument();
      });

      // Tab through project cards
      const projectCards = screen.getAllByRole('article');
      projectCards[0].focus();

      await user.keyboard('{Tab}');
      expect(projectCards[1]).toHaveFocus();

      // Enter should navigate to project
      await user.keyboard('{Enter}');
      expect(window.location.pathname).toBe('/projects/2');
    });

    it('announces status changes to screen readers', async () => {
      const user = userEvent.setup();
      render(<App />, { mocks: createProjectMocks, initialEntries: ['/projects'] });

      await waitFor(() => {
        expect(screen.getByText('Project Alpha')).toBeInTheDocument();
      });

      const createButton = screen.getByRole('button', { name: /create project/i });
      await user.click(createButton);

      const nameInput = screen.getByLabelText(/project name/i);
      await user.type(nameInput, 'New Project');

      const submitButton = screen.getByRole('button', { name: /create/i });
      await user.click(submitButton);

      await waitFor(() => {
        const successMessage = screen.getByText(/project created successfully/i);
        expect(successMessage).toHaveAttribute('role', 'alert');
        expect(successMessage).toHaveAttribute('aria-live', 'polite');
      });
    });
  });
});