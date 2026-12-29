import axios from 'axios';
import { authService } from './auth';

// La API vive en el mismo dominio, así que no hace falta configurar una URL ni CORS.
const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = authService.getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // En el login un 401 significa credenciales inválidas: el formulario muestra el mensaje.
    if (error.response?.status === 401 && !error.config.url.includes('/auth/login')) authService.logout();
    return Promise.reject(error);
  },
);

export default api;

export const mensajeError = (error, respaldo) => error.response?.data?.error || respaldo;

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
};

export const dashboardAPI = { get: () => api.get('/dashboard') };

export const parcerasAPI = {
  getAll: (archivadas = false) => api.get('/parceras', { params: archivadas ? { archivadas: 1 } : {} }),
  getByDocumento: (documento) => api.get(`/parceras/${documento}`),
  create: (data) => api.post('/parceras', data),
  update: (documento, data) => api.put(`/parceras/${documento}`, data),
  archive: (documento) => api.delete(`/parceras/${documento}`),
  restore: (documento) => api.post(`/parceras/${documento}/restaurar`),
};

export const caracterizacionAPI = {
  getByParcera: (documento) => api.get(`/caracterizacion/${documento}`),
  save: (documento, data) => api.post(`/caracterizacion/${documento}`, data),
};

export const seguimientosAPI = {
  getByParcera: (documento) => api.get(`/seguimientos/${documento}`),
  create: (documento, data) => api.post(`/seguimientos/${documento}`, data),
  update: (id, data) => api.put(`/seguimientos/seguimiento/${id}`, data),
  remove: (id) => api.delete(`/seguimientos/seguimiento/${id}`),
  removeEvidencia: (id) => api.delete(`/seguimientos/evidencias/${id}`),

  addEvidencia: async (id, archivo) => {
    const ruta = `/seguimientos/seguimiento/${id}/evidencias`;
    const { data } = await api.get('/seguimientos/evidencias/almacenamiento');
    if (data.modo !== 'blob') {
      const formData = new FormData();
      formData.append('archivo', archivo);
      return api.post(ruta, formData);
    }
    // En producción el archivo va directo a Vercel Blob y luego se registra en la API.
    const { upload } = await import('@vercel/blob/client');
    const extension = archivo.name.slice(archivo.name.lastIndexOf('.')).toLowerCase();
    const blob = await upload(`evidencias/${id}/archivo${extension}`, archivo, {
      access: 'private',
      contentType: archivo.type,
      handleUploadUrl: `/api${ruta}/autorizar`,
      headers: { Authorization: `Bearer ${authService.getToken()}` },
    });
    return api.post(`${ruta}/registrar`, { pathname: blob.pathname, nombre: archivo.name.slice(-255) });
  },

  downloadEvidencia: async ({ id, nombre_original: nombre }) => {
    const { data } = await api.get(`/seguimientos/evidencias/${id}/archivo`, { responseType: 'blob' });
    const enlace = Object.assign(document.createElement('a'), { href: URL.createObjectURL(data), download: nombre });
    enlace.click();
    setTimeout(() => URL.revokeObjectURL(enlace.href), 1000);
  },
};

export const oportunidadesAPI = {
  getByParcera: (documento) => api.get(`/oportunidades/${documento}`),
  create: (documento, data) => api.post(`/oportunidades/${documento}`, data),
  update: (id, data) => api.put(`/oportunidades/${id}`, data),
  remove: (id) => api.delete(`/oportunidades/${id}`),
};

export const psicologosAPI = {
  getOpciones: () => api.get('/psicologos/opciones'),
  getAll: () => api.get('/psicologos'),
  create: (data) => api.post('/psicologos', data),
  update: (documento, data) => api.put(`/psicologos/${documento}`, data),
  remove: (documento) => api.delete(`/psicologos/${documento}`),
};

export const catalogosAPI = {
  getAll: () => api.get('/catalogos'),
  create: (data) => api.post('/catalogos', data),
  update: (id, data) => api.put(`/catalogos/${id}`, data),
};
