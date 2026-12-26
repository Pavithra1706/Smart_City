import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { departmentApi } from '../api/endpoints.js';
import { qk } from '../api/queryKeys.js';

export const useDepartments = (options = {}) =>
  useQuery({ queryKey: qk.departments, queryFn: departmentApi.list, ...options });

// Create/update errors are shown inline by the form; delete errors are toasted by the page.
export const useSaveDepartment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) =>
      id ? departmentApi.update(id, payload) : departmentApi.create(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qk.departments }),
  });
};

export const useDeleteDepartment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => departmentApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qk.departments }),
  });
};
