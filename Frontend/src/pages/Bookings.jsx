import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import Loader from '../Components/Loader';
import useAuth from '../hooks/useAuth';
import { getUserRole } from '../context/AuthContext';
import { getBookings, updateBookingStatus } from '../services/bookingService';
import { errorMessage, formatDate, formatPrice, statusBadgeClass, unwrapList } from '../utils/helpers';

export default function Bookings() {
  const { user } = useAuth();
  const role = getUserRole(user);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    try { setItems(unwrapList(await getBookings(), 'bookings')); }
    catch (e) { toast.error(errorMessage(e, 'Could not load bookings.')); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const act = async (b, status) => {
    try { await updateBookingStatus(b._id, status); toast.success(`Booking ${status}.`); await load(); }
    catch (e) { toast.error(errorMessage(e)); }
  };

  if (loading) return <Loader text="Loading bookings..." />;
  return (
    <div className="py-2">
      <h1 className="text-3xl font-bold">{role === 'tenant' ? 'My Bookings' : 'Bookings'}</h1>
      <p className="mt-1 text-sm text-slate-400">
        {role === 'owner' ? 'Approve a booking to mark the property as rented.' : role === 'admin' ? 'All booking records on the platform.' : 'Track your booking requests. Payment opens after owner approval.'}
      </p>
      <div className="mt-8 space-y-4">
        {items.map((b) => (
          <article key={b._id} className="card space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold">{b.property?.title || 'Property'}</h2>
              <span className={`badge ${statusBadgeClass(b.status)}`}>{b.status}</span>
            </div>
            <p className="text-sm text-slate-400">
              {b.property?.address}, {b.property?.city} · Rent {formatPrice(b.monthlyRent)}/month<br />
              Start: {formatDate(b.startDate)}{b.endDate ? ` · End: ${formatDate(b.endDate)}` : ''}
              {role !== 'tenant' && b.tenant ? <><br />Tenant: {b.tenant.name} ({b.tenant.email}{b.tenant.phone ? `, ${b.tenant.phone}` : ''})</> : null}
              {b.note ? <><br />Note: {b.note}</> : null}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {(role === 'owner' || role === 'admin') && b.status === 'pending' && (<>
                <button className="btn-sm btn-approve" onClick={() => act(b, 'approved')}>Approve</button>
                <button className="btn-sm btn-reject" onClick={() => act(b, 'rejected')}>Reject</button>
              </>)}
              {['pending','approved'].includes(b.status) && (
                <button className="btn-sm" onClick={() => act(b, 'cancelled')}>Cancel booking</button>
              )}
              {role === 'admin' && b.status === 'approved' && (
                <button className="btn-sm" onClick={() => act(b, 'completed')}>Mark completed</button>
              )}
              {role === 'tenant' && b.status === 'approved' && (
                <Link to="/dashboard/payments" className="btn-sm btn-approve">Go to payments</Link>
              )}
            </div>
          </article>
        ))}
        {items.length === 0 && <div className="card text-center text-slate-400">No bookings yet.{role === 'tenant' && <> <Link to="/properties" className="text-cyan-300">Browse properties</Link> to send a booking request.</>}</div>}
      </div>
    </div>
  );
}
