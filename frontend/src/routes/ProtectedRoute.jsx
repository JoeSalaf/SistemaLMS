import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const ProtectedRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Cargando...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    console.warn(`❌ Acceso denegado. Se requiere rol: ${requiredRole}, tienes: ${user?.role}`);
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
