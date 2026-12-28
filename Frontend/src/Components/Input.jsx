export default function Input({ label, className = '', ...props }) {
  return <label className="block space-y-2">
    {label && <span className="text-sm font-medium text-slate-300">{label}</span>}
    <input className={`w-full rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/10 ${className}`} {...props} />
  </label>;
}
