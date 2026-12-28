import { Navigate, Outlet } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { dashboardPathForRole, getUserRole } from '../context/AuthContext';
import Loader from '../Components/Loader';

// শুধু নির্দিষ্ট role-এর user এই route-এ ঢুকতে পারবে
export default function RoleRoute({ roles }) {
  const { user, loading } = useAuth();
  if (loading) return <Loader text="Checking your account..." />;
  if (!user) return <Navigate to="/login" replace />;
  const role = getUserRole(user);
  if (!roles.includes(role)) return <Navigate to={dashboardPathForRole(role)} replace />;
  return <Outlet />;
}
