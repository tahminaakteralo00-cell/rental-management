import { useState } from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import toast from 'react-hot-toast';
import Input from '../Components/Input';
import Button from '../Components/Button';

export default function Contact() {
 const [form,setForm]=useState({name:'',email:'',message:''});
 const submit=e=>{e.preventDefault();const subject=encodeURIComponent(`RentSpace BD enquiry from ${form.name}`);const body=encodeURIComponent(`${form.message}\n\nFrom: ${form.name} (${form.email})`);window.location.href=`mailto:hello@rentspacebd.com?subject=${subject}&body=${body}`;toast.success('Your email app should open with the message ready to send.');};
 return <section className="container-page grid gap-12 py-20 lg:grid-cols-2"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-cyan-300">Contact</p><h1 className="mt-4 text-4xl font-bold">Let’s talk about your next space.</h1><p className="mt-5 max-w-lg leading-7 text-slate-400">Have a question about a listing or the platform? Send a message using the form.</p><div className="mt-10 space-y-5 text-sm text-slate-300"><p className="flex items-center gap-3"><Mail className="text-cyan-300"/> hello@rentspacebd.com</p><p className="flex items-center gap-3"><Phone className="text-cyan-300"/> +880 1XXX-XXXXXX</p><p className="flex items-center gap-3"><MapPin className="text-cyan-300"/> Dhaka, Bangladesh</p></div></div><form onSubmit={submit} className="glass space-y-5 rounded-3xl p-7"><Input label="Your name" required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/><Input label="Email address" type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/><label className="block space-y-2"><span className="text-sm text-slate-300">Message</span><textarea required rows="5" value={form.message} onChange={e=>setForm({...form,message:e.target.value})} className="w-full rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-3 outline-none focus:border-cyan-400"/></label><Button type="submit" className="w-full">Send via email app</Button></form></section>;
}
