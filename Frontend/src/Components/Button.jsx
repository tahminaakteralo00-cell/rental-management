export default function Button({ children, className = '', variant = 'primary', type = 'button', ...props }) {
  const styles = variant === 'outline'
    ? 'border border-slate-500/50 text-slate-100 hover:border-cyan-300 hover:text-cyan-200'
    : 'bg-cyan-400 text-slate-950 hover:bg-cyan-300 shadow-lg shadow-cyan-500/10';
  return <button type={type} className={`inline-flex items-center justify-center rounded-xl px-5 py-3 font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${styles} ${className}`} {...props}>{children}</button>;
}
