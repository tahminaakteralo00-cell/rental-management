import { MapPin, BedDouble, Bath, ArrowUpRight, Ruler } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatPrice, getImage, statusBadgeClass } from '../utils/helpers';
import { propertyTypeLabel } from '../utils/constants';

export default function PropertyCard({ property }) {
  const id = property._id || property.id;
  const image = getImage(property.images?.[0]);
  return <article className="group overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/50">
    <Link to={`/properties/${id}`} className="relative block h-56 overflow-hidden">
      <img src={image} alt={property.title || 'Rental property'} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
      <span className="absolute left-4 top-4 rounded-full bg-slate-950/80 px-3 py-1 text-xs font-semibold text-cyan-200">{propertyTypeLabel(property.propertyType)}</span>
      {property.availability && <span className={`absolute right-4 top-4 rounded-full border px-3 py-1 text-xs font-semibold capitalize ${statusBadgeClass(property.availability)}`}>{property.availability}</span>}
    </Link>
    <div className="space-y-4 p-5">
      <div>
        <p className="mb-2 flex items-center gap-1 text-xs text-slate-400"><MapPin size={14}/>{[property.address, property.city].filter(Boolean).join(', ') || 'Location available on request'}</p>
        <h3 className="line-clamp-1 text-lg font-semibold text-white">{property.title || 'Modern rental home'}</h3>
      </div>
      <div className="flex flex-wrap gap-4 text-sm text-slate-400">
        <span className="flex items-center gap-1"><BedDouble size={16}/>{property.bedrooms ?? 0} Beds</span>
        <span className="flex items-center gap-1"><Bath size={16}/>{property.bathrooms ?? 0} Baths</span>
        {property.area > 0 && <span className="flex items-center gap-1"><Ruler size={16}/>{property.area} sqft</span>}
      </div>
      <div className="flex items-center justify-between border-t border-slate-800 pt-4">
        <p className="font-bold text-cyan-300">{formatPrice(property.rentAmount)}<span className="text-xs font-normal text-slate-500"> / month</span></p>
        <Link to={`/properties/${id}`} className="flex items-center gap-1 text-sm text-white hover:text-cyan-300">Details <ArrowUpRight size={16}/></Link>
      </div>
    </div>
  </article>;
}
