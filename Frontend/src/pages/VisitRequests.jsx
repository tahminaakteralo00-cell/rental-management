import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import Loader from '../Components/Loader';
import useAuth from '../hooks/useAuth';
import { getUserRole } from '../context/AuthContext';
import { getVisitRequests, updateVisitRequestStatus } from '../services/visitRequestService';
import { errorMessage, formatDate, statusBadgeClass, unwrapList } from '../utils/helpers';

export default function VisitRequests() {
  const { user } = useAuth();
  const role = getUserRole(user);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    try { setItems(unwrapList(await getVisitRequests(), 'requests')); }
    catch (e) { toast.error(errorMessage(e, 'Could not load visit requests.')); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const act = async (r, status) => {
    let response = '';
    if (role !== 'tenant' && ['confirmed','rejected'].includes(status)) {
      response = window.prompt('Response message for the tenant (optional):', '') ?? null;
      if (response === null) return;
    }
    try { await updateVisitRequestStatus(r._id, status, response); toast.success(`Visit request ${status}.`); await load(); }
    catch (e) { toast.error(errorMessage(e)); }
  };

  if (loading) return <Loader text="Loading visit requests..." />;
  return (
    <div className="py-2">
      <h1 className="text-3xl font-bold">Property Visit Requests</h1>
      <p className="mt-1 text-sm text-slate-400">{role === 'tenant' ? 'Visits you requested from property pages.' : 'Tenants who want to visit your property.'}</p>
      <div className="mt-8 space-y-4">
        {items.map((r) => (
          <article key={r._id} className="card space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold">{r.property?.title || 'Property'}</h2>
              <span className={`badge ${statusBadgeClass(r.status)}`}>{r.status}</span>
            </div>
            <p className="text-sm text-slate-400">
              {r.property?.address}, {r.property?.city}<br />
              Visit: {formatDate(r.visitDate)} at {r.visitTime}
              {role !== 'tenant' && r.tenant ? <><br />Tenant: {r.tenant.name} ({r.tenant.email}{r.tenant.phone ? `, ${r.tenant.phone}` : ''})</> : null}
              {r.message ? <><br />Message: {r.message}</> : null}
              {r.ownerResponse ? <><br />Owner response: {r.ownerResponse}</> : null}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {(role === 'owner' || role === 'admin') && r.status === 'pending' && (<>
                <button className="btn-sm btn-approve" onClick={() => act(r, 'confirmed')}>Confirm visit</button>
                <button className="btn-sm btn-reject" onClick={() => act(r, 'rejected')}>Reject</button>
              </>)}
              {(role === 'owner' || role === 'admin') && r.status === 'confirmed' && (
                <button className="btn-sm" onClick={() => act(r, 'completed')}>Mark completed</button>
              )}
              {['pending','confirmed'].includes(r.status) && (
                <button className="btn-sm" onClick={() => act(r, 'cancelled')}>Cancel</button>
              )}
            </div>
          </article>
        ))}
        {items.length === 0 && <div className="card text-center text-slate-400">No visit requests yet.{role === 'tenant' && <> <Link to="/properties" className="text-cyan-300">Browse properties</Link> and request a visit.</>}</div>}
      </div>
    </div>
  );
}
