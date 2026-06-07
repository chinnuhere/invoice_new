import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true
});

api.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config, response } = error;

    if (response && response.status === 401) {
      const { useAuthStore } = await import('../store/authStore');
      useAuthStore.getState().clearUser();

      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }

    if (!response) {
      config.__retryCount = config.__retryCount || 0;
      if (config.__retryCount < 3) {
        config.__retryCount += 1;
        await new Promise((resolve) => setTimeout(resolve, 2000));
        return api(config);
      }
    }

    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data).then(r => r.data),
  login: (data) => api.post('/auth/login', data).then(r => r.data),
  logout: () => api.post('/auth/logout').then(r => r.data),
  getMe: () => api.get('/auth/me').then(r => r.data)
};

export const invoiceAPI = {
  getAll: (params) => api.get('/invoices', { params }).then(r => r.data),
  getOne: (id) => api.get(`/invoices/${id}`).then(r => r.data),
  create: (data) => api.post('/invoices', data).then(r => r.data),
  update: (id, data) => api.put(`/invoices/${id}`, data).then(r => r.data),
  updateStatus: (id, status) => api.patch(`/invoices/${id}/status`, { status }).then(r => r.data),
  duplicate: (id) => api.post(`/invoices/${id}/duplicate`).then(r => r.data),
  delete: (id) => api.delete(`/invoices/${id}`).then(r => r.data)
};

export const customerAPI = {
  getAll: (params) => api.get('/customers', { params }).then(r => r.data),
  getRecent: () => api.get('/customers/recent').then(r => r.data),
  getOne: (id) => api.get(`/customers/${id}`).then(r => r.data),
  create: (data) => api.post('/customers', data).then(r => r.data),
  update: (id, data) => api.put(`/customers/${id}`, data).then(r => r.data),
  delete: (id) => api.delete(`/customers/${id}`).then(r => r.data)
};

export const itemAPI = {
  getAll: (params) => api.get('/items', { params }).then(r => r.data),
  getRecent: () => api.get('/items/recent').then(r => r.data),
  getOne: (id) => api.get(`/items/${id}`).then(r => r.data),
  create: (data) => api.post('/items', data).then(r => r.data),
  update: (id, data) => api.put(`/items/${id}`, data).then(r => r.data),
  delete: (id) => api.delete(`/items/${id}`).then(r => r.data)
};

export const companyAPI = {
  get: () => api.get('/company').then(r => r.data),
  update: (data) => api.put('/company', data).then(r => r.data)
};

export const settingsAPI = {
  get: () => api.get('/settings').then(r => r.data),
  update: (data) => api.put('/settings', data).then(r => r.data)
};

export const uploadAPI = {
  upload: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }).then(r => r.data);
  }
};

export default api;
