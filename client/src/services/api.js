import axios from 'axios';

// Configurar axios por defecto
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token a todas las requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores de respuesta
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expirado o inválido
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// Funciones específicas de API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  getMe: () => api.get('/auth/me'),
};

export const parcerasAPI = {
  getAll: () => api.get('/parceras'),
  getByDocumento: (documento) => api.get(`/parceras/${documento}`),
  create: (data) => api.post('/parceras', data),
  update: (documento, data) => api.put(`/parceras/${documento}`, data),
};

export const caracterizacionAPI = {
  getByParcera: (documento) => api.get(`/caracterizacion/${documento}`),
  createOrUpdate: (documento, data) => api.post(`/caracterizacion/${documento}`, data),
};

export const seguimientosAPI = {
  getByParcera: (documento) => api.get(`/seguimientos/${documento}`),
  getById: (id) => api.get(`/seguimientos/seguimiento/${id}`),
  create: (documento, data) => api.post(`/seguimientos/${documento}`, data),
  update: (id, data) => api.put(`/seguimientos/seguimiento/${id}`, data),
  addEvidencia: (id, formData) => {
    return api.post(`/seguimientos/seguimiento/${id}/evidencias`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};

export const oportunidadesAPI = {
  getByParcera: (documento) => api.get(`/oportunidades/${documento}`),
  create: (documento, data) => api.post(`/oportunidades/${documento}`, data),
  update: (id, data) => api.put(`/oportunidades/${id}`, data),
};

export const psicologosAPI = {
  getAll: () => api.get('/psicologos'),
  getByDocumento: (documento) => api.get(`/psicologos/${documento}`),
  create: (data) => api.post('/psicologos', data),
};