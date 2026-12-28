import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import toast from 'react-hot-toast';
import PropertyCard from '../Components/PropertyCard';
import Loader from '../Components/Loader';
import { getProperties } from '../services/propertyService';

const samples = [
 {id:'sample-1',title:'Serene Luxury Residence',location:'Gulshan, Dhaka',rent:45000,bedrooms:3,bathrooms:3,type:'Apartment',image:'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80'},
 {id:'sample-2',title:'Contemporary City Apartment',location:'Bashundhara, Dhaka',rent:32000,bedrooms:2,bathrooms:2,type:'Apartment',image:'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=80'},
 {id:'sample-3',title:'Minimal Urban Living',location:'Uttara, Dhaka',rent:26000,bedrooms:2,bathrooms:2,type:'Apartment',image:'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80'},
];

export default function Properties() {
 const [params] = useSearchParams();
 const [items,setItems] = useState([]);
 const [loading,setLoading] = useState(true);
 const [search,setSearch] = useState(params.get('search') || '');
 const [type,setType] = useState('');
 useEffect(()=>{let active=true; getProperties({search,type}).then(res=>{
   const list=res.data?.properties || res.properties || res.data || [];
   if(active) setItems(Array.isArray(list) && list.length ? list : samples);
 }).catch(()=>{if(active) setItems(samples); toast.error('Showing sample listings. Connect your backend to load live properties.');})
 .finally(()=>active && setLoading(false)); return ()=>{active=false};},[type]);
 const filtered=items.filter(p=>`${p.title||''} ${p.location||p.address||''}`.toLowerCase().includes(search.toLowerCase()));
 return <section className="container-page py-16">
  <div className="mb-10"><p className="mb-3 text-xs font-bold uppercase tracking-[.2em] text-cyan-300">Find your space</p><h1 className="text-4xl font-bold">Explore properties</h1><p className="mt-3 text-slate-400">Browse rental homes and find the right fit for your next chapter.</p></div>
  <div className="mb-8 grid gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 md:grid-cols-[1fr_220px]">
   <label className="flex items-center gap-3"><Search className="text-cyan-300"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search location or property..." className="w-full bg-transparent py-2 outline-none"/></label>
   <label className="flex items-center gap-2 text-sm text-slate-400"><SlidersHorizontal size={17}/><select value={type} onChange={e=>setType(e.target.value)} className="w-full rounded-lg bg-slate-800 px-3 py-2 text-white outline-none"><option value="">All property types</option><option>Apartment</option><option>House</option><option>Studio</option><option>Office</option></select></label>
  </div>
  {loading ? <Loader text="Loading properties..."/> : filtered.length ? <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{filtered.map((p,i)=><PropertyCard key={p._id||p.id||i} property={p}/>)}</div> : <div className="rounded-2xl border border-slate-800 p-12 text-center text-slate-400">No properties match your search.</div>}
 </section>;
}
