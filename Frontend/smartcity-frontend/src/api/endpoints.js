import { api, unwrap } from './client.js';

/* ---------------- auth ---------------- */
export const authApi = {
  signup: (payload) => api.post('/auth/user/signup', payload).then(unwrap),
  signin: (payload) => api.post('/auth/user/signin', payload).then(unwrap), // { token, user }
  activate: (payload) => api.post('/auth/activate-account', payload).then(unwrap), // { token, password }
  getProfile: (userId) => api.get(`/auth/user/profile/${userId}`).then(unwrap),
  // multipart: img?, name, phoneNumber, isChanged, userId
  updateProfile: (formData) => api.put('/auth/user/update', formData).then(unwrap),
};

/* ---------------- complaints ---------------- */
export const complaintApi = {
  create: (userId, payload) => api.post(`/complaint/create/${userId}`, payload).then(unwrap),
  checkDuplicates: (payload) => api.post('/complaint/check-duplicates', payload).then(unwrap),
  getAll: () => api.get('/complaint/all').then(unwrap),
  getById: (id) => api.get(`/complaint/${id}`).then(unwrap),
  getByCitizen: (userId) => api.get(`/complaint/citizen/${userId}`).then(unwrap),
  getOfficerComplaints: () => api.get('/complaint/officer/my-complaints').then(unwrap),
  cancel: (complaintId, userId) => api.put(`/complaint/cancel/${complaintId}/${userId}`).then(unwrap),
  updateStatus: (complaintId, status) =>
    api.put(`/complaint/update-status/${complaintId}`, { status }).then(unwrap),
  assign: (complaintId, payload) => api.put(`/complaint/assign/${complaintId}`, payload).then(unwrap),
};

export const photoApi = {
  list: (complaintId) => api.get(`/complaint-photo/${complaintId}`).then(unwrap),
  upload: (complaintId, file) => {
    const form = new FormData();
    form.append('file', file);
    return api.post(`/complaint-photo/upload/${complaintId}`, form).then(unwrap);
  },
  remove: (photoId) => api.delete(`/complaint-photo/delete/${photoId}`).then(unwrap),
};

export const historyApi = {
  list: (complaintId) => api.get(`/complaint-history/${complaintId}`).then(unwrap),
};

/* ---------------- admin resources ---------------- */
export const departmentApi = {
  list: () => api.get('/department/all').then(unwrap),
  get: (id) => api.get(`/department/${id}`).then(unwrap),
  create: (payload) => api.post('/department/add', payload).then(unwrap),
  update: (id, payload) => api.put(`/department/update/${id}`, payload).then(unwrap),
  remove: (id) => api.delete(`/department/delete/${id}`).then(unwrap),
};

const staffApi = (base) => ({
  list: () => api.get(`${base}/all`).then(unwrap),
  get: (id) => api.get(`${base}/${id}`).then(unwrap),
  create: (payload) => api.post(`${base}/add`, payload).then(unwrap),
  update: (id, payload) => api.put(`${base}/update/${id}`, payload).then(unwrap),
  remove: (id) => api.delete(`${base}/delete/${id}`).then(unwrap),
});

export const officerApi = staffApi('/officer');
export const managerApi = staffApi('/department-manager');
