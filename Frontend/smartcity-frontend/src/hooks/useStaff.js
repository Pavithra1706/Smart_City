import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { managerApi, officerApi } from '../api/endpoints.js';
import { qk } from '../api/queryKeys.js';

// Officers and department managers share the same shape, so one set of hooks serves both.
// kind: 'officer' | 'manager'
const resource = (kind) =>
  kind === 'manager'
    ? { api: managerApi, key: qk.managers }
    : { api: officerApi, key: qk.officers };

export const useStaffList = (kind, options = {}) => {
  const { api, key } = resource(kind);
  return useQuery({ queryKey: key, queryFn: api.list, ...options });
};

export const useSaveStaff = (kind) => {
  const queryClient = useQueryClient();
  const { api, key } = resource(kind);
  return useMutation({
    mutationFn: ({ id, payload }) => (id ? api.update(id, payload) : api.create(payload)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });
};

export const useDeleteStaff = (kind) => {
  const queryClient = useQueryClient();
  const { api, key } = resource(kind);
  return useMutation({
    mutationFn: (id) => api.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });
};

export const useOfficers = (options = {}) => useStaffList('officer', options);
export const useManagers = (options = {}) => useStaffList('manager', options);
