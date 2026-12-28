import { Navigate, Outlet } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import Loader from '../Components/Loader';

export default function GuestOnlyRoute() {
  const { user, loading } = useAuth();

  if (loading) return <Loader text="Checking your account..." />;
  if (user) return <Navigate to="/dashboard" replace />;

  return <Outlet />;
}
