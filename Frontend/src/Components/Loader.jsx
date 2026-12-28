export default function Loader({ text = 'Loading...' }) {
  return <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 text-slate-400">
    <div className="h-9 w-9 animate-spin rounded-full border-2 border-slate-700 border-t-cyan-400" />
    <p>{text}</p>
  </div>;
}
