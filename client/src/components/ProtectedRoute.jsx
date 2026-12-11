import { Navigate, Outlet } from 'react-router-dom';
import useAuthStore from '../store/authStore';
export default function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuthStore();
  if (loading)
    return (
      <div className="grid min-h-screen place-items-center text-slate-500">
        Loading your workspace…
      </div>
    );
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}
