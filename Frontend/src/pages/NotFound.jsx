import { Link } from 'react-router-dom';
import Button from '../Components/Button';

export default function NotFound() {
 return <div className="grid min-h-[70vh] place-items-center px-5 text-center"><div><p className="text-7xl font-black text-cyan-300">404</p><h1 className="mt-4 text-2xl font-bold">Page not found</h1><p className="mt-2 text-slate-400">The page you are looking for does not exist.</p><Link to="/" className="mt-7 inline-block"><Button>Back to home</Button></Link></div></div>;
}
