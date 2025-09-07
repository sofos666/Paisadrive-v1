import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from 'react-router-dom';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: string;
}

export default function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { user, profile, isLoading } = useAuth();

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Cargando...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && profile?.role !== requiredRole) {
    // Optional: add a console log for debugging
    console.error(`Access Denied: User with role '${profile?.role}' tried to access a route that requires '${requiredRole}'`);
    return <Navigate to="/" replace />; // Redirect to home page if role doesn't match
  }

  return <>{children}</>;
}
