import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Loader from '../Components/Loader';
import { getUsers, updateUserByAdmin } from '../services/userService';
import { errorMessage, formatDate, unwrapList } from '../utils/helpers';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    try { setUsers(unwrapList(await getUsers(), 'users')); }
    catch (e) { toast.error(errorMessage(e, 'Could not load users.')); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const update = async (user, payload) => {
    try { await updateUserByAdmin(user._id, payload); toast.success('User updated.'); await load(); }
    catch (e) { toast.error(errorMessage(e)); }
  };

  if (loading) return <Loader text="Loading users..." />;
  return (
    <div className="py-2">
      <h1 className="text-3xl font-bold">Users</h1>
      <p className="mt-1 text-sm text-slate-400">Change role or deactivate an account. You cannot demote/deactivate yourself.</p>
      <div className="mt-8 space-y-3">
        {users.map((u) => (
          <div key={u._id} className="card flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">{u.name} <span className="badge ml-1 border-cyan-400/30 bg-cyan-400/10 text-cyan-300">{u.role}</span>
                {!u.isActive && <span className="badge ml-1 border-rose-400/30 bg-rose-400/10 text-rose-300">inactive</span>}</p>
              <p className="text-sm text-slate-400">{u.email}{u.phone ? ` · ${u.phone}` : ''} · Joined {formatDate(u.createdAt)}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select value={u.role} onChange={(e) => update(u, { role: e.target.value })} className="field !w-auto !py-2 text-sm" aria-label={`Role for ${u.name}`}>
                <option value="tenant">Tenant</option><option value="owner">Owner</option><option value="admin">Admin</option>
              </select>
              <button className="btn-sm" onClick={() => update(u, { isActive: !u.isActive })}>{u.isActive ? 'Deactivate' : 'Activate'}</button>
            </div>
          </div>
        ))}
        {users.length === 0 && <div className="card text-center text-slate-400">No users found.</div>}
      </div>
    </div>
  );
}
