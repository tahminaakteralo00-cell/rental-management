import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Button from '../Components/Button';
import Loader from '../Components/Loader';
import useAuth from '../hooks/useAuth';
import { getUserRole } from '../context/AuthContext';
import { getBookings } from '../services/bookingService';
import { createPaymentRecord, getPayments, updatePaymentStatus } from '../services/paymentService';
import { errorMessage, formatDate, formatPrice, statusBadgeClass, unwrapList } from '../utils/helpers';

export default function Payments() {
  const { user } = useAuth();
  const role = getUserRole(user);
  const [items, setItems] = useState([]);
  const [approvedBookings, setApprovedBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ booking: '', amount: '', paymentFor: 'rent', paymentMethod: 'mobile_banking', transactionId: '' });

  const load = useCallback(async () => {
    try {
      const [paymentsRes, bookingsRes] = await Promise.allSettled([getPayments(), getBookings()]);
      if (paymentsRes.status === 'fulfilled') setItems(unwrapList(paymentsRes.value, 'payments'));
      if (bookingsRes.status === 'fulfilled') {
        setApprovedBookings(unwrapList(bookingsRes.value, 'bookings').filter((b) => b.status === 'approved'));
      }
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      await createPaymentRecord({ ...form, amount: Number(form.amount) });
      toast.success('Payment record created as pending. Owner/admin will verify it.');
      setForm({ booking: '', amount: '', paymentFor: 'rent', paymentMethod: 'mobile_banking', transactionId: '' });
      await load();
    } catch (err) { toast.error(errorMessage(err, 'Could not create payment record.')); }
    finally { setBusy(false); }
  };

  const act = async (p, status) => {
    try { await updatePaymentStatus(p._id, status); toast.success(`Payment marked ${status}.`); await load(); }
    catch (e) { toast.error(errorMessage(e)); }
  };

  if (loading) return <Loader text="Loading payments..." />;
  return (
    <div className="py-2">
      <h1 className="text-3xl font-bold">Payments</h1>
      <p className="mt-1 max-w-2xl text-sm text-slate-400">
        This is a manual payment record system (cash / bank / mobile banking). There is no online payment gateway connected yet — the tenant submits the transaction ID and the owner/admin verifies it.
      </p>

      {role === 'tenant' && (
        <form onSubmit={submit} className="card mt-8 grid gap-4 sm:grid-cols-2">
          <h2 className="text-lg font-semibold sm:col-span-2">Submit a payment</h2>
          <label><span className="mb-1 block text-sm text-slate-300">Approved booking *</span>
            <select required value={form.booking} onChange={(e) => setForm({ ...form, booking: e.target.value })} className="field">
              <option value="">Select booking</option>
              {approvedBookings.map((b) => <option key={b._id} value={b._id}>{b.property?.title} — {formatPrice(b.monthlyRent)}/month</option>)}
            </select>
            {approvedBookings.length === 0 && <span className="mt-1 block text-xs text-amber-300">No approved booking yet. Payment opens after the owner approves your booking.</span>}
          </label>
          <label><span className="mb-1 block text-sm text-slate-300">Amount (৳) *</span>
            <input type="number" min="1" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="field" /></label>
          <label><span className="mb-1 block text-sm text-slate-300">Payment for</span>
            <select value={form.paymentFor} onChange={(e) => setForm({ ...form, paymentFor: e.target.value })} className="field">
              <option value="rent">Rent</option><option value="security_deposit">Security deposit</option><option value="other">Other</option>
            </select></label>
          <label><span className="mb-1 block text-sm text-slate-300">Method</span>
            <select value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })} className="field">
              <option value="mobile_banking">Mobile banking (bKash/Nagad)</option><option value="bank">Bank</option>
              <option value="cash">Cash</option><option value="other">Other</option>
            </select></label>
          <label className="sm:col-span-2"><span className="mb-1 block text-sm text-slate-300">Transaction ID</span>
            <input value={form.transactionId} onChange={(e) => setForm({ ...form, transactionId: e.target.value })} className="field" placeholder="e.g. bKash TrxID" /></label>
          <Button type="submit" disabled={busy || approvedBookings.length === 0} className="sm:col-span-2">{busy ? 'Submitting...' : 'Submit payment record'}</Button>
        </form>
      )}

      <div className="mt-8 space-y-4">
        {items.map((p) => (
          <article key={p._id} className="card flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">{p.property?.title || 'Property'} · {formatPrice(p.amount)}
                <span className={`badge ml-2 ${statusBadgeClass(p.status)}`}>{p.status}</span></p>
              <p className="mt-1 text-sm capitalize text-slate-400">
                {p.paymentFor?.replace('_', ' ')} · {p.paymentMethod?.replace('_', ' ')}
                {p.transactionId ? ` · TrxID: ${p.transactionId}` : ''} · {formatDate(p.createdAt)}
                {role !== 'tenant' && p.tenant ? ` · Tenant: ${p.tenant.name}` : ''}
                {p.paidAt ? ` · Paid: ${formatDate(p.paidAt)}` : ''}
              </p>
            </div>
            {(role === 'owner' || role === 'admin') && p.status === 'pending' && (
              <div className="flex gap-2">
                <button className="btn-sm btn-approve" onClick={() => act(p, 'paid')}>Verify / Paid</button>
                <button className="btn-sm btn-reject" onClick={() => act(p, 'failed')}>Mark failed</button>
              </div>
            )}
          </article>
        ))}
        {items.length === 0 && <div className="card text-center text-slate-400">No payment records yet.</div>}
      </div>
    </div>
  );
}
