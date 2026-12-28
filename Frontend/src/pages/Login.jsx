import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth';
import { dashboardPathForRole, getUserRole } from '../context/AuthContext';
import Input from '../Components/Input';
import Button from '../Components/Button';

export default function Login() {
  const location = useLocation();
  const [form, setForm] = useState({
    email: location.state?.registeredEmail || '',
    password: '',
  });
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const change = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);

    try {
      const profile = await login(form);
      toast.success('Login successful. Welcome to RentSpace BD!');
      const requestedPath = location.state?.from?.pathname;
      navigate(
        requestedPath && !['/login', '/register', '/'].includes(requestedPath)
          ? requestedPath
          : dashboardPathForRole(getUserRole(profile)),
        { replace: true }
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        'Login failed. Please check your email and password.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="glass rounded-3xl p-7 shadow-2xl sm:p-8">
      <p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-cyan-300">RentSpace BD account</p>
      <h1 className="text-3xl font-bold">Welcome back</h1>
      <p className="mb-8 mt-2 text-sm text-slate-400">Sign in to continue to your workspace.</p>

      <form onSubmit={submit} className="space-y-5">
        <Input
          label="Email address"
          type="email"
          name="email"
          autoComplete="email"
          value={form.email}
          onChange={change}
          required
          placeholder="you@example.com"
        />
        <Input
          label="Password"
          type="password"
          name="password"
          autoComplete="current-password"
          value={form.password}
          onChange={change}
          required
          placeholder="Enter your password"
        />
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? 'Signing in...' : 'Login to account'}
        </Button>
      </form>

      <p className="mt-7 text-center text-sm text-slate-400">
        Do not have an account? <Link to="/register" state={{ from: location.state?.from }} className="font-semibold text-cyan-300 hover:text-cyan-200">Register first</Link>
      </p>
    </div>
  );
}
