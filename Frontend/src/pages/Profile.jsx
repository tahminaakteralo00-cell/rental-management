import { useState } from 'react';
import toast from 'react-hot-toast';
import Button from '../Components/Button';
import Input from '../Components/Input';
import useAuth from '../hooks/useAuth';
import { getUserRole } from '../context/AuthContext';
import { updateMyProfile } from '../services/userService';
import { errorMessage } from '../utils/helpers';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const res = await updateMyProfile(form);
      setUser(res.data?.user || { ...user, ...form });
      toast.success('Profile updated.');
    } catch (err) { toast.error(errorMessage(err, 'Could not update profile.')); }
    finally { setBusy(false); }
  };

  return (
    <div className="py-2">
      <h1 className="text-3xl font-bold">My Profile</h1>
      <p className="mt-1 text-sm capitalize text-slate-400">{getUserRole(user)} account · {user?.email}</p>
      <form onSubmit={submit} className="card mt-8 max-w-xl space-y-5">
        <Input label="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <Input label="Phone number" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="01XXXXXXXXX" />
        <Button type="submit" disabled={busy}>{busy ? 'Saving...' : 'Save profile'}</Button>
      </form>
    </div>
  );
}
