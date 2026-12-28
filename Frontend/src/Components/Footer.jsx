import { Link } from 'react-router-dom';
import { Home, Mail, MapPin } from 'lucide-react';

export default function Footer() {
  return <footer className="mt-24 border-t border-slate-800 bg-slate-950/80">
    <div className="container-page grid gap-10 py-12 md:grid-cols-3">
      <div><Link to="/" className="flex items-center gap-2 text-xl font-bold"><Home className="text-cyan-300"/>RentSpace BD</Link><p className="mt-4 max-w-sm text-sm leading-6 text-slate-400">Find a place that feels like home. Explore rental spaces with a simpler, clearer experience.</p></div>
      <div><h3 className="mb-4 font-semibold">Explore</h3><div className="flex flex-col gap-3 text-sm text-slate-400"><Link to="/properties">Properties</Link><Link to="/about">About us</Link><Link to="/contact">Contact</Link></div></div>
      <div><h3 className="mb-4 font-semibold">Get in touch</h3><p className="mb-3 flex items-center gap-2 text-sm text-slate-400"><Mail size={16}/> hello@rentspacebd.com</p><p className="flex items-center gap-2 text-sm text-slate-400"><MapPin size={16}/> Dhaka, Bangladesh</p></div>
    </div><div className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">© {new Date().getFullYear()} RentSpace BD. All rights reserved.</div>
  </footer>;
}
