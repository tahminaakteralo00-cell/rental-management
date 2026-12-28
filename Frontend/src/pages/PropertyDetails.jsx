import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { BedDouble, Bath, MapPin, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../Components/Button';
import Loader from '../Components/Loader';
import useAuth from '../hooks/useAuth';
import { getProperty } from '../services/propertyService';
import { createBooking } from '../services/bookingService';
import { formatPrice, getImage } from '../utils/helpers';

export default function PropertyDetails() {
 const {id}=useParams(); const {user}=useAuth(); const [property,setProperty]=useState(null); const [loading,setLoading]=useState(true);
 useEffect(()=>{getProperty(id).then(r=>setProperty(r.data?.property||r.property||r.data||null)).catch(()=>setProperty(null)).finally(()=>setLoading(false));},[id]);
 const book=async()=>{if(id.startsWith('sample-')) return toast('This is a sample listing. Add a real property in the backend first.'); try{await createBooking({property:id});toast.success('Booking request sent!');}catch(e){toast.error(e.response?.data?.message||'Could not send booking request.');}};
 if(loading)return <Loader/>; if(!property)return <div className="container-page py-24 text-center"><h1 className="text-2xl font-bold">Property not found</h1></div>;
 const image=getImage(property.images?.[0]?.url||property.image||property.imageUrl);
 return <section className="container-page py-12"><img src={image} alt={property.title} className="h-[420px] w-full rounded-3xl object-cover"/><div className="grid gap-10 py-10 lg:grid-cols-[1fr_340px]"><div><p className="flex items-center gap-2 text-sm text-cyan-300"><MapPin size={16}/>{property.location||property.address}</p><h1 className="mt-3 text-4xl font-bold">{property.title}</h1><div className="mt-5 flex gap-6 text-sm text-slate-400"><span className="flex gap-2"><BedDouble/>{property.bedrooms||2} Bedrooms</span><span className="flex gap-2"><Bath/>{property.bathrooms||2} Bathrooms</span></div><h2 className="mt-10 text-xl font-semibold">About this property</h2><p className="mt-3 leading-7 text-slate-400">{property.description||'A comfortable rental space in a convenient location. Contact the owner for more details.'}</p></div><aside className="glass h-fit rounded-2xl p-6"><p className="text-sm text-slate-400">Monthly rent</p><p className="mt-2 text-3xl font-bold text-cyan-300">{formatPrice(property.rent||property.price)}</p><p className="mb-6 mt-1 text-xs text-slate-500">Per month</p><Button className="w-full" onClick={book} disabled={!user}>Request a booking</Button>{!user&&<p className="mt-3 text-center text-xs text-slate-500">Login to request a booking.</p>}<p className="mt-5 flex items-center gap-2 text-xs text-slate-400"><CheckCircle2 size={15} className="text-cyan-300"/> Booking request only; no online payment.</p></aside></div></section>;
}
