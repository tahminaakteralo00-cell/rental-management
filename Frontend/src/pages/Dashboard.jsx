import { useEffect, useState } from 'react';
import { Building2, CalendarDays, ShieldCheck, Wallet, KeyRound, Eye, Users, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth';
import { getUserRole } from '../context/AuthContext';
import { getBookings } from '../services/bookingService';
import { getAdminProperties, getMyProperties, getProperties } from '../services/propertyService';
import { getPayments } from '../services/paymentService';
import { getRentalRequests } from '../services/rentalRequestService';
import { getVisitRequests } from '../services/visitRequestService';
import { getUsers } from '../services/userService';
import { unwrapList } from '../utils/helpers';
import Loader from '../Components/Loader';

export default function Dashboard() {
  const { user } = useAuth();
  const role = getUserRole(user);
  const [data, setData] = useState(null);

  useEffect(() => {
    let active = true;
    const propertyCall = role === 'admin' ? getAdminProperties() : role === 'owner' ? getMyProperties() : getProperties();
    const calls = [propertyCall, getBookings(), getRentalRequests(), getVisitRequests(), getPayments()];
    if (role === 'admin') calls.push(getUsers());
    Promise.allSettled(calls).then((results) => {
      if (!active) return;
      const list = (i, key) => results[i]?.status === 'fulfilled' ? unwrapList(results[i].value, key) : [];
      const properties = list(0, 'properties');
      setData({
        properties: properties.length,
        pendingApproval: properties.filter((p) => p.approvalStatus === 'pending').length,
        bookings: list(1, 'bookings').length,
        rentalRequests: list(2, 'requests').length,
        visitRequests: list(3, 'requests').length,
        payments: list(4, 'payments').length,
        users: role === 'admin' ? list(5, 'users').length : 0,
      });
      if (results.some((r) => r.status === 'rejected')) toast.error('Some dashboard information could not be loaded. Is the backend running?');
    });
    return () => { active = false; };
  }, [role]);

  if (!data) return <Loader text="Loading your dashboard..." />;

  const cardsByRole = {
    admin: [
      ['Total properties', data.properties, Building2, '/dashboard/admin/properties'],
      ['Pending approval', data.pendingApproval, ShieldCheck, '/dashboard/admin/properties'],
      ['Total users', data.users, Users, '/dashboard/admin/users'],
      ['Bookings', data.bookings, CalendarDays, '/dashboard/bookings'],
      ['Rental requests', data.rentalRequests, KeyRound, '/dashboard/rental-requests'],
      ['Payments', data.payments, Wallet, '/dashboard/payments'],
    ],
    owner: [
      ['My properties', data.properties, Building2, '/dashboard/my-properties'],
      ['Pending approval', data.pendingApproval, ShieldCheck, '/dashboard/my-properties'],
      ['Booking requests', data.bookings, CalendarDays, '/dashboard/bookings'],
      ['Rental requests', data.rentalRequests, KeyRound, '/dashboard/rental-requests'],
      ['Visit requests', data.visitRequests, Eye, '/dashboard/visit-requests'],
      ['Payments received', data.payments, Wallet, '/dashboard/payments'],
    ],
    tenant: [
      ['Available properties', data.properties, Building2, '/properties'],
      ['My bookings', data.bookings, CalendarDays, '/dashboard/bookings'],
      ['Rental requests', data.rentalRequests, KeyRound, '/dashboard/rental-requests'],
      ['Visit requests', data.visitRequests, Eye, '/dashboard/visit-requests'],
      ['My payments', data.payments, Wallet, '/dashboard/payments'],
    ],
  };
  const intro = {
    admin: 'Approve properties, manage users, bookings and payments for the whole platform.',
    owner: 'Add your property, wait for admin approval, then manage rental, visit and booking requests.',
    tenant: 'Browse approved properties, request a visit or rental, book a home and track payments.',
  };

  return (
    <div className="py-2">
      <p className="text-sm font-semibold capitalize text-cyan-300">{role} dashboard</p>
      <h1 className="mt-2 text-3xl font-bold">Welcome, {user?.name || 'there'}!</h1>
      <p className="mt-2 max-w-2xl text-slate-400">{intro[role]}</p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {(cardsByRole[role] || cardsByRole.tenant).map(([label, value, Icon, path]) => (
          <Link key={label} to={path} className="card group transition hover:border-cyan-400/50">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">{label}</p>
              <Icon className="text-cyan-300" />
            </div>
            <p className="mt-5 flex items-end justify-between text-3xl font-bold">{value}
              <ArrowUpRight className="text-slate-600 transition group-hover:text-cyan-300" size={20} /></p>
          </Link>
        ))}
      </div>
    </div>
  );
}
