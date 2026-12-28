import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BedDouble, Bath, MapPin, CheckCircle2, Ruler, Phone, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../Components/Button';
import Loader from '../Components/Loader';
import useAuth from '../hooks/useAuth';
import { dashboardPathForRole, getUserRole } from '../context/AuthContext';
import { getProperty } from '../services/propertyService';
import { createBooking } from '../services/bookingService';
import { createRentalRequest } from '../services/rentalRequestService';
import { createVisitRequest } from '../services/visitRequestService';
import { propertyTypeLabel } from '../utils/constants';
import { errorMessage, formatPrice, getImage, statusBadgeClass } from '../utils/helpers';

const today = () => new Date().toISOString().slice(0, 10);

export default function PropertyDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const role = getUserRole(user);
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');
  const [visit, setVisit] = useState({ visitDate: '', visitTime: '11:00', message: '' });
  const [rental, setRental] = useState({ moveInDate: '', durationMonths: 12, occupants: 1, message: '' });
  const [booking, setBooking] = useState({ startDate: '', endDate: '', note: '' });

  useEffect(() => {
    getProperty(id)
      .then((r) => setProperty(r.data?.property || null))
      .catch(() => setProperty(null))
      .finally(() => setLoading(false));
  }, [id]);

  const submit = async (kind, fn, payload, success, redirect) => {
    setBusy(kind);
    try {
      await fn({ property: id, ...payload });
      toast.success(success);
      navigate(redirect);
    } catch (e) { toast.error(errorMessage(e, 'Request failed.')); }
    finally { setBusy(''); }
  };

  if (loading) return <Loader text="Loading property..." />;
  if (!property) return (
    <div className="container-page py-24 text-center">
      <h1 className="text-2xl font-bold">Property not found</h1>
      <p className="mt-2 text-slate-400">It may be pending admin approval or no longer available.</p>
      <Link to="/properties" className="mt-6 inline-block"><Button>Browse properties</Button></Link>
    </div>
  );

  const isTenant = user && role === 'tenant';
  const gallery = property.images?.length ? property.images : [null];

  return (
    <section className="container-page py-12">
      <div className="grid gap-3 md:grid-cols-3">
        <img src={getImage(gallery[0])} alt={property.title} className="h-[380px] w-full rounded-3xl object-cover md:col-span-2" />
        <div className="grid gap-3">
          {gallery.slice(1, 3).map((img, i) => <img key={i} src={getImage(img)} alt="" className="h-[184px] w-full rounded-3xl object-cover" />)}
          {gallery.length < 2 && <div className="glass grid h-[184px] place-items-center rounded-3xl p-6 text-center text-sm text-slate-400">{propertyTypeLabel(property.propertyType)} · {property.city}</div>}
          {gallery.length < 3 && <div className="glass grid h-[184px] place-items-center rounded-3xl p-6 text-center">
            <div><p className="text-2xl font-bold text-cyan-300">{formatPrice(property.rentAmount)}</p><p className="text-xs text-slate-400">per month</p></div></div>}
        </div>
      </div>

      <div className="grid gap-10 py-10 lg:grid-cols-[1fr_360px]">
        <div>
          <div className="flex flex-wrap gap-2">
            <span className={`badge ${statusBadgeClass(property.availability)}`}>{property.availability}</span>
            <span className="badge border-slate-600 text-slate-300">{propertyTypeLabel(property.propertyType)}</span>
          </div>
          <p className="mt-4 flex items-center gap-2 text-sm text-cyan-300"><MapPin size={16} />{property.address}, {property.city}</p>
          <h1 className="mt-2 text-4xl font-bold">{property.title}</h1>
          <div className="mt-5 flex flex-wrap gap-6 text-sm text-slate-400">
            <span className="flex gap-2"><BedDouble />{property.bedrooms ?? 0} Bedrooms</span>
            <span className="flex gap-2"><Bath />{property.bathrooms ?? 0} Bathrooms</span>
            {property.area > 0 && <span className="flex gap-2"><Ruler />{property.area} sqft</span>}
          </div>
          <h2 className="mt-10 text-xl font-semibold">About this property</h2>
          <p className="mt-3 leading-7 text-slate-400">{property.description}</p>
          {property.amenities?.length > 0 && (<>
            <h2 className="mt-8 text-xl font-semibold">Amenities</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {property.amenities.map((a) => <span key={a} className="badge border-cyan-400/30 bg-cyan-400/10 text-cyan-200">{a}</span>)}
            </div>
          </>)}
          <h2 className="mt-8 text-xl font-semibold">Owner</h2>
          <p className="mt-2 text-slate-400">{property.owner?.name || 'Property owner'}</p>
          <p className="mt-1 flex flex-wrap gap-4 text-sm text-slate-400">
            {property.owner?.phone && <a className="flex items-center gap-1 hover:text-cyan-300" href={`tel:${property.owner.phone}`}><Phone size={15} />{property.owner.phone}</a>}
            {property.owner?.email && <a className="flex items-center gap-1 hover:text-cyan-300" href={`mailto:${property.owner.email}`}><Mail size={15} />{property.owner.email}</a>}
          </p>
        </div>

        <aside className="space-y-5">
          <div className="glass rounded-2xl p-6">
            <p className="text-sm text-slate-400">Monthly rent</p>
            <p className="mt-1 text-3xl font-bold text-cyan-300">{formatPrice(property.rentAmount)}</p>
            <p className="mt-1 text-xs text-slate-500">Security deposit: {formatPrice(property.securityDeposit)}</p>
            <p className="mt-4 flex items-center gap-2 text-xs text-slate-400"><CheckCircle2 size={15} className="text-cyan-300" /> Manual payment record after booking approval; no online gateway yet.</p>
          </div>

          {!user && (
            <div className="glass rounded-2xl p-6 text-center">
              <p className="text-sm text-slate-300">Login as a tenant to request a visit, rental or booking.</p>
              <Link to="/login" state={{ from: { pathname: `/properties/${id}` } }} className="mt-4 block"><Button className="w-full">Login</Button></Link>
              <Link to="/register" className="mt-3 block text-sm font-semibold text-cyan-300">Create tenant account</Link>
            </div>
          )}

          {user && !isTenant && (
            <div className="glass rounded-2xl p-6 text-center">
              <p className="text-sm text-slate-300">You are signed in as {role}. Visit, rental and booking requests are sent from tenant accounts.</p>
              <Link to={dashboardPathForRole(role)} className="mt-4 block"><Button className="w-full">Go to my dashboard</Button></Link>
            </div>
          )}

          {isTenant && (<>
            <form className="glass space-y-3 rounded-2xl p-6" onSubmit={(e) => { e.preventDefault(); submit('visit', createVisitRequest, visit, 'Visit request sent to the owner!', '/dashboard/visit-requests'); }}>
              <h2 className="font-semibold">Request a property visit</h2>
              <label className="block"><span className="mb-1 block text-xs text-slate-400">Visit date</span>
                <input type="date" required min={today()} value={visit.visitDate} onChange={(e) => setVisit({ ...visit, visitDate: e.target.value })} className="field" /></label>
              <label className="block"><span className="mb-1 block text-xs text-slate-400">Visit time</span>
                <input type="time" required value={visit.visitTime} onChange={(e) => setVisit({ ...visit, visitTime: e.target.value })} className="field" /></label>
              <input value={visit.message} onChange={(e) => setVisit({ ...visit, message: e.target.value })} className="field" placeholder="Message for owner (optional)" />
              <Button type="submit" disabled={busy === 'visit'} className="w-full">{busy === 'visit' ? 'Sending...' : 'Send visit request'}</Button>
            </form>

            <form className="glass space-y-3 rounded-2xl p-6" onSubmit={(e) => { e.preventDefault(); submit('rental', createRentalRequest, { ...rental, durationMonths: Number(rental.durationMonths), occupants: Number(rental.occupants) }, 'Rental request sent to the owner!', '/dashboard/rental-requests'); }}>
              <h2 className="font-semibold">Send a rental request</h2>
              <label className="block"><span className="mb-1 block text-xs text-slate-400">Move-in date</span>
                <input type="date" required min={today()} value={rental.moveInDate} onChange={(e) => setRental({ ...rental, moveInDate: e.target.value })} className="field" /></label>
              <div className="grid grid-cols-2 gap-3">
                <label><span className="mb-1 block text-xs text-slate-400">Duration (months)</span>
                  <input type="number" min="1" max="120" value={rental.durationMonths} onChange={(e) => setRental({ ...rental, durationMonths: e.target.value })} className="field" /></label>
                <label><span className="mb-1 block text-xs text-slate-400">Occupants</span>
                  <input type="number" min="1" max="50" value={rental.occupants} onChange={(e) => setRental({ ...rental, occupants: e.target.value })} className="field" /></label>
              </div>
              <input value={rental.message} onChange={(e) => setRental({ ...rental, message: e.target.value })} className="field" placeholder="Message for owner (optional)" />
              <Button type="submit" disabled={busy === 'rental'} className="w-full">{busy === 'rental' ? 'Sending...' : 'Send rental request'}</Button>
            </form>

            <form className="glass space-y-3 rounded-2xl p-6" onSubmit={(e) => { e.preventDefault(); submit('booking', createBooking, { startDate: booking.startDate, endDate: booking.endDate || undefined, note: booking.note }, 'Booking request sent!', '/dashboard/bookings'); }}>
              <h2 className="font-semibold">Book this home</h2>
              <label className="block"><span className="mb-1 block text-xs text-slate-400">Start date</span>
                <input type="date" required min={today()} value={booking.startDate} onChange={(e) => setBooking({ ...booking, startDate: e.target.value })} className="field" /></label>
              <label className="block"><span className="mb-1 block text-xs text-slate-400">End date (optional)</span>
                <input type="date" min={booking.startDate || today()} value={booking.endDate} onChange={(e) => setBooking({ ...booking, endDate: e.target.value })} className="field" /></label>
              <input value={booking.note} onChange={(e) => setBooking({ ...booking, note: e.target.value })} className="field" placeholder="Note for owner (optional)" />
              <Button type="submit" disabled={busy === 'booking' || property.availability !== 'available'} className="w-full">
                {property.availability !== 'available' ? 'Not available for booking' : busy === 'booking' ? 'Sending...' : 'Request booking'}
              </Button>
            </form>
          </>)}
        </aside>
      </div>
    </section>
  );
}
