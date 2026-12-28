export default function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4" onMouseDown={onClose}>
    <section className="glass w-full max-w-lg rounded-2xl p-6" onMouseDown={(e) => e.stopPropagation()}>
      <div className="mb-5 flex items-center justify-between"><h2 className="text-xl font-semibold">{title}</h2><button onClick={onClose} aria-label="Close" className="text-slate-400 hover:text-white">✕</button></div>
      {children}
    </section>
  </div>;
}
