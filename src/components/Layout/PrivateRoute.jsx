import { Navigate } from 'react-router-dom';
import { authService } from '../../services/auth';

// Solo decide qué pantalla mostrar; los permisos reales los aplica la API.
const PrivateRoute = ({ children, soloAdmin = false }) => {
  if (!authService.isAuthenticated()) return <Navigate to="/login" replace />;
  if (soloAdmin && !authService.esAdmin()) return <Navigate to="/dashboard" replace />;
  return children;
};

export default PrivateRoute;
