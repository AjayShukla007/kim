import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { MockedProvider, MockedResponse } from '@apollo/client/testing';
import { InMemoryCache } from '@apollo/client';
import { useProjects } from '../useProjects';
import { GET_PROJECTS } from '../../graphql/queries';
import { createMockProject } from '../../test/utils';
import React from 'react';

const mockProjects = [
  createMockProject({ id: '1', name: 'Project 1', status: 'ACTIVE' }),
  createMockProject({ id: '2', name: 'Project 2', status: 'COMPLETED' }),
  createMockProject({ id: '3', name: 'Project 3', status: 'ON_HOLD' }),
];

const successMocks = [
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

const errorMocks = [
  {
    request: {
      query: GET_PROJECTS,
      variables: {},
    },
    error: new Error('Network error'),
  },
];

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

const createWrapper = (mocks: MockedResponse[], cache = new InMemoryCache()) => {
  return ({ children }: { children: React.ReactNode }) => (
    <MockedProvider mocks={mocks} cache={cache} addTypename={false}>
      {children}
    </MockedProvider>
  );
};

describe('useProjects', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns loading state initially', async () => {
    const { result } = renderHook(() => useProjects(), {
      wrapper: createWrapper(loadingMocks),
    });

    expect(result.current.loading).toBe(true);
    expect(result.current.data).toBeUndefined();
    expect(result.current.error).toBeUndefined();
  });

  it('returns projects data on successful fetch', async () => {
    const { result } = renderHook(() => useProjects(), {
      wrapper: createWrapper(successMocks),
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toEqual(mockProjects);
    expect(result.current.error).toBeUndefined();
  });

  it('returns error state on failed fetch', async () => {
    const { result } = renderHook(() => useProjects(), {
      wrapper: createWrapper(errorMocks),
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toBeUndefined();
    expect(result.current.error).toBeDefined();
    expect(result.current.error?.message).toBe('Network error');
  });

  it('returns empty array when no projects exist', async () => {
    const { result } = renderHook(() => useProjects(), {
      wrapper: createWrapper(emptyMocks),
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toEqual([]);
    expect(result.current.error).toBeUndefined();
  });

  it('supports refetching data', async () => {
    const { result } = renderHook(() => useProjects(), {
      wrapper: createWrapper(successMocks),
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(typeof result.current.refetch).toBe('function');
    
    // Test refetch functionality
    const refetchResult = await result.current.refetch();
    expect(refetchResult.data.projects).toEqual(mockProjects);
  });

  it('supports filtering by status', async () => {
    const filteredMocks = [
      {
        request: {
          query: GET_PROJECTS,
          variables: { filter: { status: 'ACTIVE' } },
        },
        result: {
          data: {
            projects: [mockProjects[0]],
          },
        },
      },
    ];

    const { result } = renderHook(() => useProjects({ status: 'ACTIVE' }), {
      wrapper: createWrapper(filteredMocks),
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toEqual([mockProjects[0]]);
  });

  it('supports search functionality', async () => {
    const searchMocks = [
      {
        request: {
          query: GET_PROJECTS,
          variables: { filter: { search: 'Project 1' } },
        },
        result: {
          data: {
            projects: [mockProjects[0]],
          },
        },
      },
    ];

    const { result } = renderHook(() => useProjects({ search: 'Project 1' }), {
      wrapper: createWrapper(searchMocks),
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toEqual([mockProjects[0]]);
  });

  it('supports pagination', async () => {
    const paginatedMocks = [
      {
        request: {
          query: GET_PROJECTS,
          variables: { limit: 10, offset: 0 },
        },
        result: {
          data: {
            projects: mockProjects.slice(0, 2),
          },
        },
      },
    ];

    const { result } = renderHook(() => useProjects({ limit: 10, offset: 0 }), {
      wrapper: createWrapper(paginatedMocks),
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toEqual(mockProjects.slice(0, 2));
  });

  it('handles cache updates correctly', async () => {
    const cache = new InMemoryCache();
    const { result } = renderHook(() => useProjects(), {
      wrapper: createWrapper(successMocks, cache),
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Verify data is cached
    const cachedData = cache.readQuery({
      query: GET_PROJECTS,
      variables: {},
    });

    expect(cachedData).toEqual({ projects: mockProjects });
  });

  it('handles network errors gracefully', async () => {
    const networkErrorMocks = [
      {
        request: {
          query: GET_PROJECTS,
          variables: {},
        },
        networkError: new Error('Network connection failed'),
      },
    ];

    const { result } = renderHook(() => useProjects(), {
      wrapper: createWrapper(networkErrorMocks),
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBeDefined();
    expect(result.current.error?.message).toContain('Network connection failed');
  });

  it('handles GraphQL errors gracefully', async () => {
    const graphqlErrorMocks = [
      {
        request: {
          query: GET_PROJECTS,
          variables: {},
        },
        result: {
          errors: [{ message: 'Unauthorized access' }],
        },
      },
    ];

    const { result } = renderHook(() => useProjects(), {
      wrapper: createWrapper(graphqlErrorMocks),
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBeDefined();
    expect(result.current.error?.message).toContain('Unauthorized access');
  });

  it('supports optimistic updates', async () => {
    const cache = new InMemoryCache();
    
    // Pre-populate cache
    cache.writeQuery({
      query: GET_PROJECTS,
      variables: {},
      data: { projects: mockProjects },
    });

    const { result } = renderHook(() => useProjects(), {
      wrapper: createWrapper([], cache),
    });

    // Should immediately return cached data
    expect(result.current.data).toEqual(mockProjects);
    expect(result.current.loading).toBe(false);
  });

  it('handles concurrent requests correctly', async () => {
    const { result: result1 } = renderHook(() => useProjects(), {
      wrapper: createWrapper(successMocks),
    });

    const { result: result2 } = renderHook(() => useProjects(), {
      wrapper: createWrapper(successMocks),
    });

    await waitFor(() => {
      expect(result1.current.loading).toBe(false);
      expect(result2.current.loading).toBe(false);
    });

    expect(result1.current.data).toEqual(mockProjects);
    expect(result2.current.data).toEqual(mockProjects);
  });

  it('cleans up subscriptions on unmount', async () => {
    const { result, unmount } = renderHook(() => useProjects(), {
      wrapper: createWrapper(successMocks),
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Unmount should not cause any errors
    expect(() => unmount()).not.toThrow();
  });
});