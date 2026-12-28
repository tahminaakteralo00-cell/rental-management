import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import Button from '../Components/Button';
import Loader from '../Components/Loader';
import Modal from '../Components/Modal';
import { createProperty, deleteProperty, getMyProperties, updateProperty } from '../services/propertyService';
import { PROPERTY_TYPES, propertyTypeLabel } from '../utils/constants';
import { errorMessage, formatPrice, getImage, statusBadgeClass, unwrapList } from '../utils/helpers';

const EMPTY = { title:'', description:'', propertyType:'apartment', address:'', city:'Dhaka', area:'', bedrooms:2, bathrooms:1, rentAmount:'', securityDeposit:'', amenities:'', images:'', availability:'available' };

export default function MyProperties() {
  const [params] = useSearchParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(params.get('add') === '1');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try { setItems(unwrapList(await getMyProperties(), 'properties')); }
    catch (e) { toast.error(errorMessage(e, 'Could not load your properties.')); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const change = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const startAdd = () => { setEditing(null); setForm(EMPTY); setOpen(true); };
  const startEdit = (p) => {
    setEditing(p);
    setForm({ ...EMPTY, ...p, amenities: (p.amenities || []).join(', '), images: (p.images || []).join(', ') });
    setOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    const payload = { ...form, area: Number(form.area) || 0, bedrooms: Number(form.bedrooms) || 0,
      bathrooms: Number(form.bathrooms) || 0, rentAmount: Number(form.rentAmount), securityDeposit: Number(form.securityDeposit) || 0 };
    try {
      if (editing) { await updateProperty(editing._id, payload); toast.success('Property updated. It is pending admin approval again.'); }
      else { await createProperty(payload); toast.success('Property submitted for admin approval.'); }
      setOpen(false); await load();
    } catch (err) { toast.error(errorMessage(err, 'Could not save property.')); }
    finally { setBusy(false); }
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.title}"? Related bookings/requests/payments will also be removed.`)) return;
    try { await deleteProperty(p._id); toast.success('Property deleted.'); await load(); }
    catch (e) { toast.error(errorMessage(e, 'Could not delete property.')); }
  };

  if (loading) return <Loader text="Loading your properties..." />;
  return (
    <div className="py-2">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h1 className="text-3xl font-bold">My Properties</h1>
        <p className="mt-1 text-sm text-slate-400">New and edited properties become public after admin approval.</p></div>
        <Button onClick={startAdd}><Plus size={17} className="mr-1" /> Add Property</Button>
      </div>

      {items.length === 0 ? (
        <div className="card mt-8 text-center text-slate-400">No property yet. Click “Add Property” to list your home for rent.</div>
      ) : (
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {items.map((p) => (
            <article key={p._id} className="card overflow-hidden !p-0">
              <img src={getImage(p.images?.[0])} alt={p.title} className="h-44 w-full object-cover" />
              <div className="space-y-3 p-5">
                <div className="flex flex-wrap gap-2">
                  <span className={`badge ${statusBadgeClass(p.approvalStatus)}`}>{p.approvalStatus}</span>
                  <span className={`badge ${statusBadgeClass(p.availability)}`}>{p.availability}</span>
                  <span className="badge border-slate-600 text-slate-300">{propertyTypeLabel(p.propertyType)}</span>
                </div>
                <h2 className="text-lg font-semibold">{p.title}</h2>
                <p className="text-sm text-slate-400">{p.address}, {p.city} · {p.bedrooms} bed · {p.bathrooms} bath</p>
                <p className="font-bold text-cyan-300">{formatPrice(p.rentAmount)} / month</p>
                {p.approvalStatus === 'rejected' && p.rejectionReason && <p className="text-sm text-rose-300">Rejection reason: {p.rejectionReason}</p>}
                <div className="flex gap-2 pt-1">
                  <button className="btn-sm" onClick={() => startEdit(p)}><Pencil size={14} /> Edit</button>
                  <button className="btn-sm btn-reject" onClick={() => remove(p)}><Trash2 size={14} /> Delete</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit property' : 'Add property'}>
        <form onSubmit={submit} className="grid max-h-[70vh] gap-4 overflow-y-auto pr-1 sm:grid-cols-2">
          <label className="sm:col-span-2"><span className="mb-1 block text-sm text-slate-300">Title *</span>
            <input name="title" required value={form.title} onChange={change} className="field" placeholder="3BHK family apartment in Mirpur" /></label>
          <label className="sm:col-span-2"><span className="mb-1 block text-sm text-slate-300">Description *</span>
            <textarea name="description" required rows="3" value={form.description} onChange={change} className="field" /></label>
          <label><span className="mb-1 block text-sm text-slate-300">Type *</span>
            <select name="propertyType" value={form.propertyType} onChange={change} className="field">
              {PROPERTY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select></label>
          <label><span className="mb-1 block text-sm text-slate-300">Availability</span>
            <select name="availability" value={form.availability} onChange={change} className="field">
              <option value="available">Available</option><option value="rented">Rented</option><option value="unavailable">Unavailable</option>
            </select></label>
          <label><span className="mb-1 block text-sm text-slate-300">Address *</span>
            <input name="address" required value={form.address} onChange={change} className="field" /></label>
          <label><span className="mb-1 block text-sm text-slate-300">City *</span>
            <input name="city" required value={form.city} onChange={change} className="field" /></label>
          <label><span className="mb-1 block text-sm text-slate-300">Monthly rent (৳) *</span>
            <input name="rentAmount" type="number" min="0" required value={form.rentAmount} onChange={change} className="field" /></label>
          <label><span className="mb-1 block text-sm text-slate-300">Security deposit (৳)</span>
            <input name="securityDeposit" type="number" min="0" value={form.securityDeposit} onChange={change} className="field" /></label>
          <label><span className="mb-1 block text-sm text-slate-300">Bedrooms</span>
            <input name="bedrooms" type="number" min="0" value={form.bedrooms} onChange={change} className="field" /></label>
          <label><span className="mb-1 block text-sm text-slate-300">Bathrooms</span>
            <input name="bathrooms" type="number" min="0" value={form.bathrooms} onChange={change} className="field" /></label>
          <label><span className="mb-1 block text-sm text-slate-300">Area (sqft)</span>
            <input name="area" type="number" min="0" value={form.area} onChange={change} className="field" /></label>
          <label><span className="mb-1 block text-sm text-slate-300">Amenities (comma separated)</span>
            <input name="amenities" value={form.amenities} onChange={change} className="field" placeholder="Lift, Generator, Gas" /></label>
          <label className="sm:col-span-2"><span className="mb-1 block text-sm text-slate-300">Image URLs (comma separated)</span>
            <input name="images" value={form.images} onChange={change} className="field" placeholder="https://..." /></label>
          <div className="flex gap-3 sm:col-span-2">
            <Button type="submit" disabled={busy} className="flex-1">{busy ? 'Saving...' : editing ? 'Save changes' : 'Submit for approval'}</Button>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
