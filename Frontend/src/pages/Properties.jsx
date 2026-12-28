import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import toast from 'react-hot-toast';
import PropertyCard from '../Components/PropertyCard';
import Loader from '../Components/Loader';
import { getProperties } from '../services/propertyService';
import { PROPERTY_TYPES } from '../utils/constants';
import { unwrapList } from '../utils/helpers';

export default function Properties() {
  const [params] = useSearchParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(params.get('search') || '');
  const [type, setType] = useState('');
  const [maxRent, setMaxRent] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    const query = {};
    if (search.trim()) query.search = search.trim();
    if (type) query.propertyType = type;
    if (maxRent) query.maxRent = maxRent;
    const timer = setTimeout(() => {
      getProperties(query)
        .then((res) => { if (active) setItems(unwrapList(res, 'properties')); })
        .catch(() => { if (active) { setItems([]); toast.error('Could not load properties. Is the backend running on port 7000?'); } })
        .finally(() => active && setLoading(false));
    }, 350);
    return () => { active = false; clearTimeout(timer); };
  }, [search, type, maxRent]);

  return (
    <section className="container-page py-16">
      <div className="mb-10">
        <p className="mb-3 text-xs font-bold uppercase tracking-[.2em] text-cyan-300">Find your space</p>
        <h1 className="text-4xl font-bold">Explore properties</h1>
        <p className="mt-3 text-slate-400">Admin-approved rental homes from owners across Bangladesh.</p>
      </div>
      <div className="mb-8 grid gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 md:grid-cols-[1fr_200px_180px]">
        <label className="flex items-center gap-3"><Search className="shrink-0 text-cyan-300" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search area, city or property..." className="w-full bg-transparent py-2 outline-none" /></label>
        <label className="flex items-center gap-2 text-sm text-slate-400"><SlidersHorizontal size={17} />
          <select value={type} onChange={(e) => setType(e.target.value)} className="field !py-2">
            <option value="">All property types</option>
            {PROPERTY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select></label>
        <input type="number" min="0" value={maxRent} onChange={(e) => setMaxRent(e.target.value)} placeholder="Max rent (৳)" className="field !py-2" />
      </div>
      {loading ? <Loader text="Loading properties..." />
        : items.length ? <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{items.map((p) => <PropertyCard key={p._id} property={p} />)}</div>
        : <div className="rounded-2xl border border-slate-800 p-12 text-center text-slate-400">
            No approved properties match your search yet. Owners can register and add a property; it appears here after admin approval.
          </div>}
    </section>
  );
}
