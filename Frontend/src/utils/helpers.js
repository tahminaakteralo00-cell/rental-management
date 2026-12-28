export const formatPrice = (value) =>
  new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 0 }).format(Number(value || 0));

export const getImage = (image, fallback = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80') => {
  if (!image) return fallback;
  if (typeof image === 'string') return image;
  return image.url || fallback;
};

export const formatDate = (value) => value
  ? new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  : '—';

export const errorMessage = (error, fallback = 'Something went wrong. Please try again.') =>
  error?.response?.data?.message || error?.message || fallback;

// Backend response { success, data: { properties: [...] } } থেকে list বের করা
export const unwrapList = (response, key) => {
  const list = response?.data?.[key] ?? response?.[key] ?? response?.data;
  return Array.isArray(list) ? list : [];
};

export const statusBadgeClass = (status) => {
  const map = {
    pending: 'bg-amber-400/10 text-amber-300 border-amber-400/30',
    approved: 'bg-emerald-400/10 text-emerald-300 border-emerald-400/30',
    confirmed: 'bg-emerald-400/10 text-emerald-300 border-emerald-400/30',
    paid: 'bg-emerald-400/10 text-emerald-300 border-emerald-400/30',
    available: 'bg-emerald-400/10 text-emerald-300 border-emerald-400/30',
    rejected: 'bg-rose-400/10 text-rose-300 border-rose-400/30',
    failed: 'bg-rose-400/10 text-rose-300 border-rose-400/30',
    cancelled: 'bg-slate-400/10 text-slate-300 border-slate-400/30',
    completed: 'bg-cyan-400/10 text-cyan-300 border-cyan-400/30',
    rented: 'bg-violet-400/10 text-violet-300 border-violet-400/30',
    unavailable: 'bg-slate-400/10 text-slate-300 border-slate-400/30',
  };
  return map[status] || map.pending;
};
