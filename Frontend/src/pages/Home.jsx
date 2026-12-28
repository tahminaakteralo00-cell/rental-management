import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Search, ShieldCheck, KeyRound, Headphones, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import PropertyCard from '../Components/PropertyCard';
import Button from '../Components/Button';
import { getProperties } from '../services/propertyService';
import { unwrapList } from '../utils/helpers';


export default function Home() {
  const navigate = useNavigate();
  const [featured, setFeatured] = useState([]);
  const [featuredState, setFeaturedState] = useState('loading');
  useEffect(() => {
    getProperties({ availability: 'available' })
      .then((res) => { setFeatured(unwrapList(res, 'properties').slice(0, 3)); setFeaturedState('ready'); })
      .catch(() => setFeaturedState('error'));
  }, []);
  return <div>
    <section className="relative flex min-h-[680px] items-center overflow-hidden">
      <img src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=2200&q=90" alt="Modern apartment interior" className="absolute inset-0 h-full w-full object-cover"/>
      <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/85 to-slate-950/25"/>
      <div className="absolute inset-0 bg-slate-950/20"/>
      <div className="container-page relative grid gap-12 py-24 lg:grid-cols-[1.1fr_.9fr] lg:items-center">
        <motion.div initial={{opacity:0,y:25}} animate={{opacity:1,y:0}} transition={{duration:.7}}>
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-300/10 px-4 py-2 text-xs font-semibold uppercase tracking-[.2em] text-cyan-200"><span className="h-2 w-2 rounded-full bg-cyan-300"/> Find your next address</p>
          <h1 className="max-w-3xl text-5xl font-bold leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-7xl">A better place to <span className="text-gradient">call home.</span></h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">Discover thoughtfully selected rental homes in the places you love. Search simply, explore confidently, and settle in.</p>
          <div className="mt-9 flex flex-wrap gap-4"><Link to="/properties"><Button>Explore properties <ArrowRight className="ml-2" size={18}/></Button></Link><Link to="/about"><Button variant="outline">How it works</Button></Link></div>
          <div className="mt-12 flex flex-wrap gap-8 text-sm text-slate-300"><span className="flex items-center gap-2"><ShieldCheck className="text-cyan-300" size={18}/> Trusted listings</span><span className="flex items-center gap-2"><KeyRound className="text-cyan-300" size={18}/> Easy booking</span></div>
        </motion.div>
        <motion.div initial={{opacity:0,x:25}} animate={{opacity:1,x:0}} transition={{duration:.8,delay:.15}} className="glass hidden rounded-3xl p-3 lg:block">
          <img src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1100&q=85" alt="Elegant living room" className="h-[390px] w-full rounded-2xl object-cover"/>
          <div className="flex items-center justify-between px-3 py-4"><div><p className="font-semibold">Designed for better living</p><p className="mt-1 text-xs text-slate-400">Spaces that feel right</p></div><span className="rounded-full bg-cyan-300/10 px-3 py-2 text-xs text-cyan-200">Featured space</span></div>
        </motion.div>
      </div>
    </section>
    <section className="container-page -mt-8 relative z-10">
      <form onSubmit={(e)=>{e.preventDefault();navigate(`/properties?search=${encodeURIComponent(e.currentTarget.search.value)}`)}} className="glass grid gap-3 rounded-2xl p-4 md:grid-cols-[1fr_auto] md:items-end md:p-5">
        <label className="block"><span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">Where do you want to live?</span><span className="flex items-center gap-3"><Search className="text-cyan-300"/><input name="search" placeholder="Search by area, city or property name..." className="w-full bg-transparent py-2 text-sm text-white outline-none placeholder:text-slate-500"/></span></label>
        <Button type="submit">Search homes <ArrowRight size={17} className="ml-2"/></Button>
      </form>
    </section>
    <section className="container-page py-24">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4"><div><p className="mb-3 text-xs font-bold uppercase tracking-[.2em] text-cyan-300">Curated for you</p><h2 className="text-3xl font-bold sm:text-4xl">Featured properties</h2><p className="mt-3 text-slate-400">Explore a few spaces to inspire your next move.</p></div><Link to="/properties" className="flex items-center gap-2 text-sm text-cyan-300 hover:text-cyan-200">View all properties <ArrowRight size={16}/></Link></div>
      {featuredState === 'loading' ? <p className="text-slate-400">Loading featured properties...</p>
        : featured.length ? <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{featured.map((item)=><PropertyCard key={item._id} property={item}/>)}</div>
        : <div className="rounded-2xl border border-slate-800 p-10 text-center text-slate-400">{featuredState === 'error' ? 'Could not load properties. Please make sure the backend server is running.' : 'No approved properties yet. Register as an owner and add the first property.'}</div>}
    </section>
    <section className="border-y border-slate-800 bg-slate-900/40 py-20"><div className="container-page grid gap-10 md:grid-cols-3">
      {[['01','Discover','Browse homes with clear details and useful filters.'],['02','Connect','Find a space and send a booking request.'],['03','Move in','Coordinate with the property owner and plan your move.']].map(([n,t,d])=><div key={n}><p className="mb-5 text-4xl font-light text-cyan-300/70">{n}</p><h3 className="mb-2 text-xl font-semibold">{t}</h3><p className="text-sm leading-6 text-slate-400">{d}</p></div>)}
    </div></section>
    <section className="container-page py-20"><div className="glass flex flex-col items-start justify-between gap-6 rounded-3xl p-8 md:flex-row md:items-center md:p-12"><div><p className="mb-3 text-xs font-bold uppercase tracking-[.2em] text-cyan-300">Your next chapter</p><h2 className="max-w-xl text-3xl font-bold">Ready to find a place that feels like yours?</h2></div><Link to="/properties"><Button>Start exploring <ArrowRight className="ml-2" size={18}/></Button></Link></div></section>
  </div>;
}
