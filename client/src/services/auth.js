// Utilidades para autenticación
export const authService = {
  // Verificar si hay un usuario autenticado
  isAuthenticated: () => {
    const token = localStorage.getItem('token');
    return !!token;
  },

  // Obtener usuario actual
  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    
    try {
      return JSON.parse(userStr);
    } catch (error) {
      console.error('Error parsing user data:', error);
      return null;
    }
  },

  // Verificar si el usuario tiene un rol específico
  hasRole: (role) => {
    const user = authService.getCurrentUser();
    return user && user.rol === role;
  },

  // Obtener documento del psicólogo (si es psicólogo)
  getPsicologoDocumento: () => {
    const user = authService.getCurrentUser();
    return user ? user.psicologo_documento : null;
  },

  // Guardar sesión
  saveSession: (token, user) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  },

  // Cerrar sesión
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  },

  // Obtener token
  getToken: () => {
    return localStorage.getItem('token');
  }
};