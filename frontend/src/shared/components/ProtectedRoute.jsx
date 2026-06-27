import { Navigate } from 'react-router-dom';
import { useAuth } from '../../modules/auth/hooks/useAuth';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-xl text-blue-600 font-semibold animate-pulse">Cargando CampusGuard...</p>
      </div>
    );
  }

  // Si no está autenticado, redirige al login y borra el historial previo
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Si está autenticado, renderiza la vista solicitada
  return children;
};

export default ProtectedRoute;
