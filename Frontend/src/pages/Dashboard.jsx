import { useEffect, useState } from 'react';
import { Building2, CalendarDays, ShieldCheck, Users, Wallet, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth';
import { getUserRole } from '../context/AuthContext';
import { getBookings } from '../services/bookingService';
import { getProperties } from '../services/propertyService';
import Loader from '../Components/Loader';

function getList(response, keys) {
  let data = response;
  while (data?.data && typeof data.data === 'object' && !Array.isArray(data.data)) data = data.data;
  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }
  return Array.isArray(data) ? data : [];
}

export default function Dashboard() {
  const { user } = useAuth();
  const isAdmin = getUserRole(user) === 'admin';
  const [counts, setCounts] = useState({ properties: 0, bookings: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.allSettled([getProperties(), getBookings()])
      .then(([propertiesResult, bookingsResult]) => {
        if (!active) return;
        const properties = propertiesResult.status === 'fulfilled'
          ? getList(propertiesResult.value, ['properties', 'items'])
          : [];
        const bookings = bookingsResult.status === 'fulfilled'
          ? getList(bookingsResult.value, ['bookings', 'items'])
          : [];
        setCounts({ properties: properties.length, bookings: bookings.length });

        if (propertiesResult.status === 'rejected' || bookingsResult.status === 'rejected') {
          toast.error('Some dashboard information could not be loaded from the server.');
        }
      })
      .finally(() => active && setLoading(false));

    return () => { active = false; };
  }, []);

  if (loading) return <Loader text="Loading your dashboard..." />;

  const cards = isAdmin
    ? [
        ['Total properties', counts.properties, Building2],
        ['Booking records', counts.bookings, CalendarDays],
        ['Account role', 'Admin', ShieldCheck],
      ]
    : [
        ['Available properties', counts.properties, Building2],
        ['My booking requests', counts.bookings, CalendarDays],
        ['Payments', '—', Wallet],
      ];

  return (
    <div className="py-4">
      <p className="text-sm font-semibold text-cyan-300">{isAdmin ? 'Administration' : 'Your workspace'}</p>
      <h1 className="mt-2 text-3xl font-bold">Welcome, {user?.name || 'there'}!</h1>
      <p className="mt-2 text-slate-400">
        {isAdmin
          ? 'Manage and monitor the RentSpace BD platform from your admin account.'
          : 'Your account is ready. Explore rental properties and manage your booking requests.'}
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(([label, value, Icon]) => (
          <div key={label} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">{label}</p>
              <Icon className="text-cyan-300" />
            </div>
            <p className="mt-5 text-3xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
        <h2 className="font-semibold">{isAdmin ? 'Admin access' : 'Getting started'}</h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          {isAdmin
            ? 'You are signed in with an admin role. Admin permissions are verified by the backend; hiding or showing frontend links alone does not provide security.'
            : 'You are signed in. Browse available properties to view details and send a booking request.'}
        </p>
        <Link to="/properties" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-cyan-300 hover:text-cyan-200">
          {isAdmin ? 'View all properties' : 'Explore properties'} <ArrowUpRight size={16} />
        </Link>
      </div>
    </div>
  );
}
