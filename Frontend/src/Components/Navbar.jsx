import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, Home, LogOut, LayoutDashboard } from 'lucide-react';
import { useState } from 'react';
import useAuth from '../hooks/useAuth';
import { dashboardPathForRole, getUserRole } from '../context/AuthContext';

const links = [['Home', '/home'], ['Properties', '/properties'], ['About', '/about'], ['Contact', '/contact']];
const roleLabel = { admin: 'Admin', owner: 'Owner', tenant: 'Tenant' };

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const role = getUserRole(user);
  const dashboardPath = dashboardPathForRole(role);
  const navClass = ({ isActive }) => `text-sm transition hover:text-cyan-300 ${isActive ? 'text-cyan-300' : 'text-slate-300'}`;

  const signOut = () => { logout(); setOpen(false); navigate('/login', { replace: true }); };

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-slate-950/85 backdrop-blur-xl">
      <nav className="container-page flex h-[76px] items-center justify-between">
        <Link to="/home" className="flex items-center gap-2 text-xl font-bold tracking-tight">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-cyan-400 text-slate-950"><Home size={19} /></span>
          Rent<span className="text-cyan-300">Space</span><span className="text-xs text-slate-500">BD</span>
        </Link>
        <div className="hidden items-center gap-8 md:flex">
          {links.map(([label, path]) => <NavLink key={path} to={path} className={navClass}>{label}</NavLink>)}
        </div>
        <div className="hidden items-center gap-3 md:flex">
          {user ? (<>
            <span className="hidden text-xs text-slate-400 lg:inline">{user?.name || user?.email} · {roleLabel[role] || 'Tenant'}</span>
            <Link to={dashboardPath} className="flex items-center gap-2 text-sm text-slate-200 hover:text-cyan-300"><LayoutDashboard size={16} /> Dashboard</Link>
            <button onClick={signOut} className="flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2 text-sm hover:border-cyan-400"><LogOut size={15} /> Logout</button>
          </>) : (<>
            <Link to="/login" className="text-sm text-slate-200 hover:text-cyan-300">Login</Link>
            <Link to="/register" className="rounded-xl bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300">Register</Link>
          </>)}
        </div>
        <button className="text-slate-200 md:hidden" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">{open ? <X /> : <Menu />}</button>
      </nav>
      {open && (
        <div className="border-t border-slate-800 bg-slate-950 px-5 py-5 md:hidden">
          <div className="flex flex-col gap-4">
            {links.map(([label, path]) => <NavLink key={path} to={path} onClick={() => setOpen(false)} className={navClass}>{label}</NavLink>)}
            {user ? (<>
              <Link to={dashboardPath} onClick={() => setOpen(false)} className="text-sm text-slate-200">Dashboard ({roleLabel[role] || 'Tenant'})</Link>
              <button onClick={signOut} className="flex items-center gap-2 text-left text-sm text-rose-300"><LogOut size={15} /> Logout</button>
            </>) : (<>
              <Link to="/login" onClick={() => setOpen(false)} className="text-sm text-slate-200">Login</Link>
              <Link to="/register" onClick={() => setOpen(false)} className="text-sm font-semibold text-cyan-300">Register</Link>
            </>)}
          </div>
        </div>
      )}
    </header>
  );
}
