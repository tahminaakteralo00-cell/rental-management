import { Link, Outlet } from 'react-router-dom';
import { Home } from 'lucide-react';

export default function AuthLayout() {
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-slate-950 px-4 py-12">
      <div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&q=80')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950/95 via-slate-950/85 to-cyan-950/50" />
      <div className="relative w-full max-w-md">
        <Link to="/register" className="mb-7 inline-flex items-center gap-2 text-xl font-bold tracking-tight">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-400 text-slate-950"><Home size={20} /></span>
          Rent<span className="text-cyan-300">Space</span><span className="text-xs text-slate-500">BD</span>
        </Link>
        <Outlet />
        <p className="mt-6 text-center text-xs text-slate-500">Secure access to your rental management workspace.</p>
      </div>
    </main>
  );
}
