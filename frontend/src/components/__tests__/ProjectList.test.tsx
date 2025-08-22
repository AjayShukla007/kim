import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { render, createMockProject, userEvent } from '../../test/utils';
import { ProjectList } from '../ProjectList';
import { GET_PROJECTS } from '../../graphql/queries';
import { DELETE_PROJECT } from '../../graphql/mutations';

const mockProjects = [
  createMockProject({ id: '1', name: 'Project 1', status: 'ACTIVE' }),
  createMockProject({ id: '2', name: 'Project 2', status: 'COMPLETED' }),
  createMockProject({ id: '3', name: 'Project 3', status: 'ON_HOLD' }),
];

const mocks = [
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

const mockWithError = [
  {
    request: {
      query: GET_PROJECTS,
      variables: {},
    },
    error: new Error('Failed to fetch projects'),
  },
];

const mockWithLoading = [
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

describe('ProjectList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders loading state initially', async () => {
    render(<ProjectList />, { mocks: mockWithLoading });
    
    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
  });

  it('renders projects list successfully', async () => {
    render(<ProjectList />, { mocks });
    
    await waitFor(() => {
      expect(screen.getByText('Project 1')).toBeInTheDocument();
      expect(screen.getByText('Project 2')).toBeInTheDocument();
      expect(screen.getByText('Project 3')).toBeInTheDocument();
    });
  });

  it('displays project status correctly', async () => {
    render(<ProjectList />, { mocks });
    
    await waitFor(() => {
      expect(screen.getByText('ACTIVE')).toBeInTheDocument();
      expect(screen.getByText('COMPLETED')).toBeInTheDocument();
      expect(screen.getByText('ON_HOLD')).toBeInTheDocument();
    });
  });

  it('renders error state when query fails', async () => {
    render(<ProjectList />, { mocks: mockWithError });
    
    await waitFor(() => {
      expect(screen.getByText(/failed to fetch projects/i)).toBeInTheDocument();
    });
  });

  it('renders empty state when no projects exist', async () => {
    const emptyMocks = [
      {
        request: {
          query: GET_PROJECTS,
          variables: {},
        },
        result: {
          data: {
            projects: [],
          },
        },
      },
    ];

    render(<ProjectList />, { mocks: emptyMocks });
    
    await waitFor(() => {
      expect(screen.getByText(/no projects found/i)).toBeInTheDocument();
    });
  });

  it('handles project deletion', async () => {
    const user = userEvent.setup();
    const deleteMocks = [
      ...mocks,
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
    ];

    render(<ProjectList />, { mocks: deleteMocks });
    
    await waitFor(() => {
      expect(screen.getByText('Project 1')).toBeInTheDocument();
    });

    const deleteButton = screen.getAllByLabelText(/delete project/i)[0];
    await user.click(deleteButton);

    // Confirm deletion in modal
    const confirmButton = screen.getByRole('button', { name: /confirm/i });
    await user.click(confirmButton);

    await waitFor(() => {
      expect(screen.getByText(/project deleted successfully/i)).toBeInTheDocument();
    });
  });

  it('filters projects by status', async () => {
    const user = userEvent.setup();
    render(<ProjectList />, { mocks });
    
    await waitFor(() => {
      expect(screen.getByText('Project 1')).toBeInTheDocument();
    });

    // Filter by ACTIVE status
    const statusFilter = screen.getByLabelText(/filter by status/i);
    await user.selectOptions(statusFilter, 'ACTIVE');

    await waitFor(() => {
      expect(screen.getByText('Project 1')).toBeInTheDocument();
      expect(screen.queryByText('Project 2')).not.toBeInTheDocument();
      expect(screen.queryByText('Project 3')).not.toBeInTheDocument();
    });
  });

  it('searches projects by name', async () => {
    const user = userEvent.setup();
    render(<ProjectList />, { mocks });
    
    await waitFor(() => {
      expect(screen.getByText('Project 1')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/search projects/i);
    await user.type(searchInput, 'Project 1');

    await waitFor(() => {
      expect(screen.getByText('Project 1')).toBeInTheDocument();
      expect(screen.queryByText('Project 2')).not.toBeInTheDocument();
      expect(screen.queryByText('Project 3')).not.toBeInTheDocument();
    });
  });

  it('navigates to project details on click', async () => {
    const user = userEvent.setup();
    render(<ProjectList />, { mocks });
    
    await waitFor(() => {
      expect(screen.getByText('Project 1')).toBeInTheDocument();
    });

    const projectCard = screen.getByText('Project 1').closest('div');
    await user.click(projectCard!);

    // Check if navigation occurred (this would depend on your routing setup)
    expect(window.location.pathname).toBe('/projects/1');
  });

  it('handles keyboard navigation', async () => {
    const user = userEvent.setup();
    render(<ProjectList />, { mocks });
    
    await waitFor(() => {
      expect(screen.getByText('Project 1')).toBeInTheDocument();
    });

    const firstProject = screen.getByText('Project 1').closest('div');
    firstProject?.focus();

    await user.keyboard('{Enter}');
    expect(window.location.pathname).toBe('/projects/1');
  });

  it('displays correct accessibility attributes', async () => {
    render(<ProjectList />, { mocks });
    
    await waitFor(() => {
      expect(screen.getByText('Project 1')).toBeInTheDocument();
    });

    const projectCards = screen.getAllByRole('article');
    expect(projectCards).toHaveLength(3);

    projectCards.forEach(card => {
      expect(card).toHaveAttribute('tabIndex', '0');
      expect(card).toHaveAttribute('role', 'article');
    });
  });
});