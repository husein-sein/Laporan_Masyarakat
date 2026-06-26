'use client';
import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import DashboardLayout from '@/components/DashboardLayout';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  Search, 
  UserPlus, 
  MoreVertical, 
  Shield, 
  Mail,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  Loader2,
  ShieldCheck,
  ShieldAlert,
  User as UserIcon,
  Calendar
} from 'lucide-react';

export default function UserManagement() {
  const { user: currentUser } = useAuth();
  const { darkMode } = useTheme();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (currentUser?.role === 'superadmin') {
      fetchUsers();
    }
  }, [currentUser]);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users');
      setUsers(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChangeRole = async (userId, newRole) => {
    try {
      await api.put(`/users/${userId}/role`, { role: newRole });
      fetchUsers();
      alert("Role berhasil diubah");
    } catch (err) {
      alert("Gagal mengubah role");
    }
  };

  const handleDelete = async (userId) => {
    if (!confirm('Yakin ingin menghapus user ini?')) return;
    try {
      await api.delete(`/users/${userId}`);
      fetchUsers();
    } catch (err) {
      alert('Gagal menghapus user');
    }
  };

  const getFullUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http') || path.startsWith('data:')) return path;
    return `http://localhost:5000${path}`;
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(search.toLowerCase()) || 
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  if (currentUser?.role !== 'superadmin') {
    return <DashboardLayout><div className="p-20 text-center font-bold text-rose-500">Akses Ditolak.</div></DashboardLayout>;
  }

  return (
    <DashboardLayout>
      <div className="space-y-12 pb-20">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 px-4">
          <div>
            <h1 className={`text-4xl font-black italic tracking-tighter uppercase ${darkMode ? 'text-white' : 'text-slate-900'}`}>
               Manajemen <span className="text-blue-600">Otoritas</span>
            </h1>
            <div className="w-12 h-1 bg-yellow-400 rounded-full mt-2"></div>
            <p className="text-slate-400 mt-4 font-bold text-sm uppercase tracking-widest">Kendali Penuh Akses Sistem & User</p>
          </div>
          <div className="flex gap-4">
             <div className={`px-8 py-4 rounded-2xl border flex items-center gap-3 ${darkMode ? 'bg-white/5 border-white/5' : 'bg-blue-50 border-blue-100'}`}>
                <Users className="text-blue-600" />
                <div>
                   <p className={`text-xl font-black italic tracking-tighter ${darkMode ? 'text-white' : 'text-slate-900'}`}>{users.length}</p>
                   <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Total Akun</p>
                </div>
             </div>
          </div>
        </header>

        {/* User Search & Table */}
        <div className={`rounded-[3rem] border shadow-2xl overflow-hidden transition-all duration-500 ${darkMode ? 'bg-slate-900 border-white/5 shadow-black/40' : 'bg-white border-slate-100 shadow-slate-200/50'}`}>
          <div className={`p-10 border-b flex flex-col md:flex-row items-center justify-between gap-6 ${darkMode ? 'border-white/5' : 'border-slate-50'}`}>
            <div className="relative w-full md:w-96 group">
               <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={20} />
               <input 
                type="text" 
                placeholder="CARI NAMA / EMAIL..."
                className={`w-full pl-14 pr-6 py-4 rounded-2xl outline-none transition-all font-black text-xs tracking-widest uppercase ${darkMode ? 'bg-black/40 border-white/5 focus:border-blue-600 text-white' : 'bg-slate-50 border-transparent focus:bg-white focus:border-blue-600 shadow-inner'}`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
               />
            </div>
            <button className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-600/30 hover:scale-105 active:scale-95 transition-all flex items-center gap-3">
               <UserPlus size={18} /> TAMBAH USER
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className={`text-left ${darkMode ? 'bg-black/20' : 'bg-slate-50/50'}`}>
                  <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Identitas Pengguna</th>
                  <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Peran Sistem</th>
                  <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Status Akun</th>
                  <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] text-center">Otoritas</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${darkMode ? 'divide-white/5' : 'divide-slate-50'}`}>
                {loading ? (
                   <tr>
                     <td colSpan="4" className="p-32 text-center">
                        <Loader2 className="animate-spin text-blue-600 mx-auto mb-4" size={32} />
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Menyinkronkan Data Pengguna...</p>
                     </td>
                   </tr>
                ) : filteredUsers.length === 0 ? (
                   <tr><td colSpan="4" className="p-32 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">Data tidak ditemukan</td></tr>
                ) : filteredUsers.map((u) => (
                  <tr key={u.id} className={`transition-colors ${darkMode ? 'hover:bg-white/5' : 'hover:bg-blue-50/30'}`}>
                    <td className="px-10 py-8">
                      <div className="flex items-center gap-5">
                        <div className={`w-14 h-14 rounded-2xl overflow-hidden flex items-center justify-center border-2 shrink-0 ${darkMode ? 'bg-white/5 border-white/5' : 'bg-blue-50 border-blue-100 shadow-inner'}`}>
                          {u.photo ? (
                            <img src={getFullUrl(u.photo)} className="w-full h-full object-cover" />
                          ) : (
                            <UserIcon size={24} className="text-blue-600" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className={`font-black text-lg tracking-tight truncate ${darkMode ? 'text-white' : 'text-slate-900'}`}>{u.name}</p>
                          <p className="text-[10px] text-blue-500 font-black uppercase tracking-widest flex items-center gap-2">
                             <Mail size={12} /> {u.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-10 py-8">
                      <div className="flex items-center gap-3">
                         <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                            u.role === 'superadmin' ? 'bg-indigo-600 text-white' :
                            u.role === 'admin' ? 'bg-amber-500 text-white' : 'bg-slate-400 text-white'
                         }`}>
                            <Shield size={18} />
                         </div>
                         <div>
                            <span className={`text-[10px] font-black uppercase tracking-widest ${
                               u.role === 'superadmin' ? 'text-indigo-500' :
                               u.role === 'admin' ? 'text-amber-500' : 'text-slate-400'
                            }`}>
                              {u.role === 'superadmin' ? 'SYSTEM OWNER' : u.role.toUpperCase()}
                            </span>
                            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Level Akses {u.role === 'superadmin' ? 'S' : 'A'}</p>
                         </div>
                      </div>
                    </td>
                    <td className="px-10 py-8">
                       <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/50"></div>
                          <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">AKTIF</span>
                       </div>
                    </td>
                    <td className="px-10 py-8">
                       <div className="flex items-center justify-center gap-4">
                          <select 
                            className={`text-[10px] font-black uppercase tracking-widest outline-none rounded-xl px-4 py-3 cursor-pointer transition-all ${
                               darkMode ? 'bg-white/5 text-white border-white/10' : 'bg-slate-100 text-slate-900 border-transparent focus:bg-white focus:ring-2 focus:ring-blue-600'
                            }`}
                            value={u.role}
                            onChange={(e) => handleChangeRole(u.id, e.target.value)}
                            disabled={u.id === currentUser.id}
                          >
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                            <option value="superadmin">Super Admin</option>
                          </select>
                          <button 
                             onClick={() => handleDelete(u.id)}
                             className={`p-3 rounded-xl transition-all ${darkMode ? 'text-slate-600 hover:text-rose-500 hover:bg-rose-500/10' : 'text-slate-300 hover:text-rose-500 hover:bg-rose-50'}`} 
                             disabled={u.id === currentUser.id}
                          >
                             <Trash2 size={20} />
                          </button>
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Insights Section */}
        <div className="grid md:grid-cols-3 gap-10">
           <div className={`p-10 rounded-[3rem] border relative overflow-hidden group ${darkMode ? 'bg-slate-900 border-white/5' : 'bg-slate-900 text-white'}`}>
              <ShieldCheck className="absolute -bottom-10 -right-10 w-48 h-48 opacity-5 -rotate-12 transition-transform group-hover:rotate-0" />
              <div className="relative z-10 space-y-4">
                 <h4 className="text-xl font-black italic tracking-tighter uppercase text-blue-500">System Integrity</h4>
                 <p className="text-sm font-medium opacity-60 leading-relaxed italic">"Pastikan setiap peran diberikan kepada personil yang memiliki kapabilitas dan integritas tinggi."</p>
              </div>
           </div>
           {/* Decorative spacer or more insights */}
        </div>
      </div>
    </DashboardLayout>
  );
}
