import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, Moon, Sun, Home, LogOut, LayoutDashboard } from 'lucide-react';
import { useState } from 'react';
import useAuth from '../hooks/useAuth';
import useTheme from '../hooks/useTheme';
import { getUserRole } from '../context/AuthContext';

const links = [['Home', '/home'], ['Properties', '/properties'], ['About', '/about'], ['Contact', '/contact']];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const role = getUserRole(user);
  const navClass = ({ isActive }) =>
    `text-sm transition hover:text-cyan-300 ${isActive ? 'text-cyan-300' : 'text-slate-300'}`;

  const signOut = () => {
    logout();
    setOpen(false);
    navigate('/login', { replace: true });
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-slate-950/85 backdrop-blur-xl">
      <nav className="container-page flex h-[76px] items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-2 text-xl font-bold tracking-tight">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-cyan-400 text-slate-950"><Home size={19} /></span>
          Rent<span className="text-cyan-300">Space</span><span className="text-xs text-slate-500">BD</span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {links.map(([label, path]) => <NavLink key={path} to={path} className={navClass}>{label}</NavLink>)}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <button onClick={toggleTheme} className="rounded-xl border border-slate-700 p-2 text-slate-300 hover:text-cyan-300" aria-label="Toggle theme">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <span className="hidden text-xs text-slate-400 lg:inline">{user?.name || user?.email} · {role === 'admin' ? 'Admin' : 'User'}</span>
          <Link to="/dashboard" className="flex items-center gap-2 text-sm text-slate-200 hover:text-cyan-300"><LayoutDashboard size={16} /> Dashboard</Link>
          <button onClick={signOut} className="flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2 text-sm hover:border-cyan-400">
            <LogOut size={15} /> Logout
          </button>
        </div>

        <button className="text-slate-200 md:hidden" onClick={() => setOpen((value) => !value)} aria-label="Toggle menu">
          {open ? <X /> : <Menu />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-slate-800 bg-slate-950 px-5 py-5 md:hidden">
          <div className="flex flex-col gap-4">
            {links.map(([label, path]) => <NavLink key={path} to={path} onClick={() => setOpen(false)} className={navClass}>{label}</NavLink>)}
            <Link to="/dashboard" onClick={() => setOpen(false)} className="text-sm text-slate-200">Dashboard</Link>
            <button onClick={toggleTheme} className="text-left text-sm text-slate-300">Switch theme</button>
            <button onClick={signOut} className="flex items-center gap-2 text-left text-sm text-rose-300"><LogOut size={15} /> Logout</button>
          </div>
        </div>
      )}
    </header>
  );
}

