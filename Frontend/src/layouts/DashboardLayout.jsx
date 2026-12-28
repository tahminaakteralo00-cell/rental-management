import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Building2 } from 'lucide-react';
import Navbar from '../Components/Navbar';
import useAuth from '../hooks/useAuth';
import { getUserRole } from '../context/AuthContext';

export default function DashboardLayout() {
  const { user } = useAuth();
  const isAdmin = getUserRole(user) === 'admin';

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
      isActive ? 'bg-cyan-400/10 text-cyan-300' : 'text-slate-400 hover:bg-white/5 hover:text-white'
    }`;

  return (
    <>
      <Navbar />
      <div className="container-page grid gap-8 pt-28 pb-12 md:grid-cols-[230px_1fr]">
        <aside className="h-fit rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-slate-500">
            {isAdmin ? 'Admin workspace' : 'User workspace'}
          </p>
          <p className="mb-5 truncate text-sm font-semibold text-white">{user?.name || user?.email}</p>
          <div className="flex flex-col gap-2">
            <NavLink to="/dashboard" end className={linkClass}><LayoutDashboard size={17} /> Overview</NavLink>
            <NavLink to="/properties" className={linkClass}><Building2 size={17} /> {isAdmin ? 'All properties' : 'Browse properties'}</NavLink>
          </div>
          <div className="mt-5 border-t border-slate-800 pt-4 text-xs text-slate-500">
            Account type: <span className="font-semibold capitalize text-cyan-300">{getUserRole(user) === 'admin' ? 'Admin' : 'User'}</span>
          </div>
        </aside>
        <main className="min-h-[65vh]"><Outlet /></main>
      </div>
    </>
  );
}
