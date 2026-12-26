import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { complaintApi, historyApi, photoApi } from '../api/endpoints.js';
import { qk } from '../api/queryKeys.js';
import { getErrorMessage } from '../utils/errors.js';

/* ---------------- queries ---------------- */

export const useAllComplaints = (options = {}) =>
  useQuery({ queryKey: qk.complaints.all, queryFn: complaintApi.getAll, ...options });

export const useCitizenComplaints = (userId) =>
  useQuery({
    queryKey: qk.complaints.citizen(userId),
    queryFn: () => complaintApi.getByCitizen(userId),
    enabled: Boolean(userId),
  });

export const useOfficerComplaints = (options = {}) =>
  useQuery({
    queryKey: qk.complaints.officer,
    queryFn: complaintApi.getOfficerComplaints,
    ...options,
  });

export const useComplaint = (id) =>
  useQuery({
    queryKey: qk.complaints.detail(id),
    queryFn: () => complaintApi.getById(id),
    enabled: Boolean(id),
  });

export const useComplaintPhotos = (id) =>
  useQuery({
    queryKey: qk.complaints.photos(id),
    queryFn: () => photoApi.list(id),
    enabled: Boolean(id),
  });

export const useComplaintHistory = (id) =>
  useQuery({
    queryKey: qk.complaints.history(id),
    queryFn: () => historyApi.list(id),
    enabled: Boolean(id),
  });

/* ---------------- mutations ---------------- */

const useRefreshComplaints = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: qk.complaints.root });
};

// Create / duplicate-check / photo upload are driven by the new-complaint form,
// which needs to react to specific errors (409 duplicate), so they don't toast on their own.
export const useCreateComplaint = () => {
  const refresh = useRefreshComplaints();
  return useMutation({
    mutationFn: ({ userId, payload }) => complaintApi.create(userId, payload),
    onSuccess: refresh,
  });
};

export const useCheckDuplicates = () =>
  useMutation({ mutationFn: (payload) => complaintApi.checkDuplicates(payload) });

export const useUploadPhoto = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ complaintId, file }) => photoApi.upload(complaintId, file),
    onSuccess: (_data, { complaintId }) =>
      queryClient.invalidateQueries({ queryKey: qk.complaints.photos(complaintId) }),
  });
};

export const useDeletePhoto = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (photoId) => photoApi.remove(photoId),
    onSuccess: () => {
      toast.success('Photo deleted');
      queryClient.invalidateQueries({ queryKey: ['complaints', 'photos'] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
};

export const useCancelComplaint = () => {
  const refresh = useRefreshComplaints();
  return useMutation({
    mutationFn: ({ complaintId, userId }) => complaintApi.cancel(complaintId, userId),
    onSuccess: () => {
      toast.success('Complaint cancelled');
      refresh();
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
};

export const useUpdateComplaintStatus = () => {
  const refresh = useRefreshComplaints();
  return useMutation({
    mutationFn: ({ complaintId, status }) => complaintApi.updateStatus(complaintId, status),
    onSuccess: () => {
      toast.success('Status updated');
      refresh();
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
};

export const useAssignComplaint = () => {
  const refresh = useRefreshComplaints();
  return useMutation({
    mutationFn: ({ complaintId, payload }) => complaintApi.assign(complaintId, payload),
    onSuccess: () => {
      toast.success('Complaint assigned');
      refresh();
    },
    // The assign form shows the server message inline, so no toast here.
  });
};
