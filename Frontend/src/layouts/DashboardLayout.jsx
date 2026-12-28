import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Building2, CalendarDays, Wallet, Users, ShieldCheck, KeyRound, Eye, UserRound, PlusCircle } from 'lucide-react';
import Navbar from '../Components/Navbar';
import useAuth from '../hooks/useAuth';
import { dashboardPathForRole, getUserRole } from '../context/AuthContext';

const MENUS = {
  admin: [
    ['Overview', '/dashboard/admin', LayoutDashboard],
    ['Property Approval', '/dashboard/admin/properties', ShieldCheck],
    ['All Bookings', '/dashboard/bookings', CalendarDays],
    ['Rental Requests', '/dashboard/rental-requests', KeyRound],
    ['Visit Requests', '/dashboard/visit-requests', Eye],
    ['Payments', '/dashboard/payments', Wallet],
    ['Users', '/dashboard/admin/users', Users],
    ['Browse Properties', '/properties', Building2],
    ['My Profile', '/dashboard/profile', UserRound],
  ],
  owner: [
    ['Overview', '/dashboard/owner', LayoutDashboard],
    ['My Properties', '/dashboard/my-properties', Building2],
    ['Add Property', '/dashboard/my-properties?add=1', PlusCircle],
    ['Booking Requests', '/dashboard/bookings', CalendarDays],
    ['Rental Requests', '/dashboard/rental-requests', KeyRound],
    ['Visit Requests', '/dashboard/visit-requests', Eye],
    ['Payments', '/dashboard/payments', Wallet],
    ['Browse Properties', '/properties', Building2],
    ['My Profile', '/dashboard/profile', UserRound],
  ],
  tenant: [
    ['Overview', '/dashboard/tenant', LayoutDashboard],
    ['Browse Properties', '/properties', Building2],
    ['My Bookings', '/dashboard/bookings', CalendarDays],
    ['Rental Requests', '/dashboard/rental-requests', KeyRound],
    ['Visit Requests', '/dashboard/visit-requests', Eye],
    ['Payments', '/dashboard/payments', Wallet],
    ['My Profile', '/dashboard/profile', UserRound],
  ],
};
const TITLES = { admin: 'Admin workspace', owner: 'Owner workspace', tenant: 'Tenant workspace' };

export default function DashboardLayout() {
  const { user } = useAuth();
  const role = getUserRole(user);
  const menu = MENUS[role] || MENUS.tenant;
  const linkClass = ({ isActive }) =>
    `flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${isActive ? 'bg-cyan-400/10 text-cyan-300' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`;

  return (
    <>
      <Navbar />
      <div className="container-page grid gap-6 pt-24 pb-12 lg:grid-cols-[240px_1fr]">
        <aside className="h-fit rounded-2xl border border-slate-800 bg-slate-900/60 p-5 lg:sticky lg:top-24">
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-slate-500">{TITLES[role] || TITLES.tenant}</p>
          <p className="truncate text-sm font-semibold text-white">{user?.name || user?.email}</p>
          <p className="mb-5 mt-1 text-xs text-slate-500">Account type: <span className="font-semibold capitalize text-cyan-300">{role}</span></p>
          <nav className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
            {menu.map(([label, path, Icon]) => (
              <NavLink key={label} to={path} end={path === dashboardPathForRole(role)} className={linkClass}>
                <Icon size={17} /> {label}
              </NavLink>
            ))}
          </nav>
        </aside>
        <main className="min-h-[65vh] min-w-0"><Outlet /></main>
      </div>
    </>
  );
}
