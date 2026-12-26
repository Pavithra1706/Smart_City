import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../api/endpoints.js';
import { qk } from '../api/queryKeys.js';

// Auth hooks leave error handling to the forms (they show inline messages / field errors).
export const useSignin = () => useMutation({ mutationFn: authApi.signin });
export const useSignup = () => useMutation({ mutationFn: authApi.signup });
export const useActivateAccount = () => useMutation({ mutationFn: authApi.activate });

export const useProfile = (userId) =>
  useQuery({
    queryKey: qk.profile(userId),
    queryFn: () => authApi.getProfile(userId),
    enabled: Boolean(userId),
  });

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authApi.updateProfile,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['profile'] }),
  });
};
