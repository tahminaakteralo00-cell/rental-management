import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth';
import Input from '../Components/Input';
import Button from '../Components/Button';

export default function Register() {
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', phone: '', role: 'tenant', password: '', confirmPassword: '' });
  const [busy, setBusy] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const change = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const submit = async (event) => {
    event.preventDefault();

    if (form.password.length < 8) {
      toast.error('Password must contain at least 8 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      await register({ name: form.name, email: form.email, phone: form.phone, role: form.role, password: form.password });
      toast.success('Registration complete. Now login with your account.');
      navigate('/login', { replace: true, state: { registeredEmail: form.email.trim().toLowerCase(), from: location.state?.from } });
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        'Registration failed. Please try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="glass rounded-3xl p-7 shadow-2xl sm:p-8">
      <p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-cyan-300">Join RentSpace BD</p>
      <h1 className="text-3xl font-bold">Create your account</h1>
      <p className="mb-7 mt-2 text-sm text-slate-400">Register first, then login to access the platform.</p>

      <form onSubmit={submit} className="space-y-4">
        <Input label="Full name" name="name" autoComplete="name" value={form.name} onChange={change} required placeholder="Your full name" />
        <Input label="Email address" type="email" name="email" autoComplete="email" value={form.email} onChange={change} required placeholder="you@example.com" />
        <Input label="Phone number" type="tel" name="phone" autoComplete="tel" value={form.phone} onChange={change} placeholder="01XXXXXXXXX" />
        <label className="block space-y-2">
          <span className="text-sm font-medium text-slate-300">I am registering as</span>
          <select name="role" value={form.role} onChange={change} className="w-full rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-white outline-none focus:border-cyan-400">
            <option value="tenant">Tenant — I want to rent a home</option>
            <option value="owner">Owner — I want to rent out my property</option>
          </select>
        </label>
        <Input label="Password" type="password" name="password" autoComplete="new-password" value={form.password} onChange={change} minLength={8} required placeholder="At least 8 characters" />
        <Input label="Confirm password" type="password" name="confirmPassword" autoComplete="new-password" value={form.confirmPassword} onChange={change} minLength={8} required placeholder="Enter password again" />
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? 'Creating account...' : 'Register account'}
        </Button>
      </form>

      <div className="mt-5 rounded-xl border border-cyan-400/20 bg-cyan-400/5 p-3 text-xs leading-5 text-slate-400">
        Choose Tenant if you are looking for a home, or Owner if you want to list your property. Admin access cannot be selected here; it is assigned by the system administrator.
      </div>

      <p className="mt-6 text-center text-sm text-slate-400">
        Already registered? <Link to="/login" state={{ from: location.state?.from }} className="font-semibold text-cyan-300 hover:text-cyan-200">Login here</Link>
      </p>
    </div>
  );
}
