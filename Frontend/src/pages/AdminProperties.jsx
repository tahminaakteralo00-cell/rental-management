import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Check, X, Trash2 } from 'lucide-react';
import Loader from '../Components/Loader';
import { deleteProperty, getAdminProperties, updatePropertyApproval } from '../services/propertyService';
import { errorMessage, formatPrice, getImage, statusBadgeClass, unwrapList } from '../utils/helpers';

export default function AdminProperties() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('pending');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try { setItems(unwrapList(await getAdminProperties(filter ? { approvalStatus: filter } : {}), 'properties')); }
    catch (e) { toast.error(errorMessage(e, 'Could not load properties.')); }
    finally { setLoading(false); }
  }, [filter]);
  useEffect(() => { load(); }, [load]);

  const act = async (p, status) => {
    let reason = '';
    if (status === 'rejected') {
      reason = window.prompt('Rejection reason (owner will see this):', '') ?? null;
      if (reason === null) return;
    }
    try { await updatePropertyApproval(p._id, status, reason); toast.success(`Property ${status}.`); await load(); }
    catch (e) { toast.error(errorMessage(e)); }
  };
  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.title}" permanently?`)) return;
    try { await deleteProperty(p._id); toast.success('Property deleted.'); await load(); }
    catch (e) { toast.error(errorMessage(e)); }
  };

  return (
    <div className="py-2">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h1 className="text-3xl font-bold">Property Approval</h1>
        <p className="mt-1 text-sm text-slate-400">Only approved properties are visible to tenants.</p></div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="field !w-auto">
          <option value="pending">Pending</option><option value="approved">Approved</option>
          <option value="rejected">Rejected</option><option value="">All</option>
        </select>
      </div>
      {loading ? <Loader /> : items.length === 0 ? (
        <div className="card mt-8 text-center text-slate-400">No {filter || ''} properties found.</div>
      ) : (
        <div className="mt-8 space-y-4">
          {items.map((p) => (
            <article key={p._id} className="card flex flex-col gap-4 sm:flex-row">
              <img src={getImage(p.images?.[0])} alt={p.title} className="h-36 w-full rounded-xl object-cover sm:w-52" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap gap-2">
                  <span className={`badge ${statusBadgeClass(p.approvalStatus)}`}>{p.approvalStatus}</span>
                  <span className={`badge ${statusBadgeClass(p.availability)}`}>{p.availability}</span>
                </div>
                <h2 className="text-lg font-semibold">{p.title}</h2>
                <p className="text-sm text-slate-400">{p.address}, {p.city} · {p.bedrooms} bed · {p.bathrooms} bath · <span className="font-semibold text-cyan-300">{formatPrice(p.rentAmount)}/month</span></p>
                <p className="line-clamp-2 text-sm text-slate-400">{p.description}</p>
                <p className="text-xs text-slate-500">Owner: {p.owner?.name} ({p.owner?.email}{p.owner?.phone ? `, ${p.owner.phone}` : ''})</p>
                {p.rejectionReason && <p className="text-sm text-rose-300">Reason: {p.rejectionReason}</p>}
                <div className="flex flex-wrap gap-2 pt-1">
                  {p.approvalStatus !== 'approved' && <button className="btn-sm btn-approve" onClick={() => act(p, 'approved')}><Check size={14} /> Approve</button>}
                  {p.approvalStatus !== 'rejected' && <button className="btn-sm btn-reject" onClick={() => act(p, 'rejected')}><X size={14} /> Reject</button>}
                  <button className="btn-sm" onClick={() => remove(p)}><Trash2 size={14} /> Delete</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
