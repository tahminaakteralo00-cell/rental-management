import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import AuthLayout from '../layouts/AuthLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import ProtectedRoute from './ProtectedRoute';
import GuestOnlyRoute from './GuestOnlyRoute';
import RoleRoute from './RoleRoute';
import Home from '../pages/Home';
import About from '../pages/About';
import Contact from '../pages/Contact';
import Properties from '../pages/Properties';
import PropertyDetails from '../pages/PropertyDetails';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Dashboard from '../pages/Dashboard';
import MyProperties from '../pages/MyProperties';
import AdminProperties from '../pages/AdminProperties';
import AdminUsers from '../pages/AdminUsers';
import Bookings from '../pages/Bookings';
import Payments from '../pages/Payments';
import RentalRequests from '../pages/RentalRequests';
import VisitRequests from '../pages/VisitRequests';
import Profile from '../pages/Profile';
import NotFound from '../pages/NotFound';
import useAuth from '../hooks/useAuth';
import { dashboardPathForRole, getUserRole } from '../context/AuthContext';

function DashboardRedirect() {
  const { user } = useAuth();
  return <Navigate to={dashboardPathForRole(getUserRole(user))} replace />;
}

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />

        <Route element={<GuestOnlyRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
          </Route>
        </Route>

        {/* Public browsing */}
        <Route element={<MainLayout />}>
          <Route path="/home" element={<Home />} />
          <Route path="/properties" element={<Properties />} />
          <Route path="/properties/:id" element={<PropertyDetails />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
        </Route>

        {/* Role-based dashboards */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<DashboardRedirect />} />
            <Route element={<RoleRoute roles={['admin']} />}>
              <Route path="/dashboard/admin" element={<Dashboard />} />
              <Route path="/dashboard/admin/properties" element={<AdminProperties />} />
              <Route path="/dashboard/admin/users" element={<AdminUsers />} />
            </Route>
            <Route element={<RoleRoute roles={['owner']} />}>
              <Route path="/dashboard/owner" element={<Dashboard />} />
              <Route path="/dashboard/my-properties" element={<MyProperties />} />
            </Route>
            <Route element={<RoleRoute roles={['tenant']} />}>
              <Route path="/dashboard/tenant" element={<Dashboard />} />
            </Route>
            <Route path="/dashboard/bookings" element={<Bookings />} />
            <Route path="/dashboard/rental-requests" element={<RentalRequests />} />
            <Route path="/dashboard/visit-requests" element={<VisitRequests />} />
            <Route path="/dashboard/payments" element={<Payments />} />
            <Route path="/dashboard/profile" element={<Profile />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
