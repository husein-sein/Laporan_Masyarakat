'use client';
import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import DashboardLayout from '@/components/DashboardLayout';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Terminal, ShieldCheck, Users, FileText, Activity, 
  Database, Server, Zap, Shield, X, ArrowRight, 
  User as UserIcon, Mail, Clock, Trash2, CheckCircle2,
  XCircle, Loader2, MapPin, ChevronLeft
} from 'lucide-react';
import Link from 'next/link';


const REJECTION_PRESETS = [
  "Bukti foto kurang jelas atau buram",
  "Laporan tidak sesuai dengan kategori",
  "Lokasi kejadian tidak spesifik atau salah",
  "Laporan mengandung konten tidak pantas/hoaks",
  "Laporan duplikat atau sudah pernah dilaporkan"
];

const ROLE_CONFIG = {

  superadmin: { label: 'Super Admin', color: 'text-indigo-500', bg: 'bg-indigo-500/10', icon: <Shield size={16} /> },
  admin:      { label: 'Admin',       color: 'text-amber-500',  bg: 'bg-amber-500/10',  icon: <ShieldCheck size={16} /> },
  user:       { label: 'User',        color: 'text-slate-400',  bg: 'bg-slate-100',     icon: <UserIcon size={16} /> },
};

export default function SuperConsole() {
  const { user: currentUser } = useAuth();
  const { darkMode } = useTheme();
  const [stats, setStats] = useState({ counts: {}, recentActivity: [] });
  const [users, setUsers] = useState([]);
  const [laporan, setLaporan] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingLaporan, setLoadingLaporan] = useState(true);
  const [roleChanging, setRoleChanging] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'laporan'
  const [laporanTab, setLaporanTab] = useState('pending');
  const [rejectionModal, setRejectionModal] = useState({ isOpen: false, reportId: null, reason: '' });


  useEffect(() => {
    fetchStats();
    fetchUsers();
    fetchLaporan();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get('/laporan/stats');
      setStats(res.data.data);
    } catch (err) { console.error(err); }
    finally { setLoadingStats(false); }
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users');
      setUsers(res.data.data);
    } catch (err) { console.error(err); }
    finally { setLoadingUsers(false); }
  };

  const fetchLaporan = async () => {
    try {
      const res = await api.get('/laporan');
      setLaporan(res.data.data || []);
    } catch (err) { console.error(err); }
    finally { setLoadingLaporan(false); }
  };

  const handleUpdateStatus = async (id, status, reason = null) => {
    if (status === 'ditolak' && !reason) {
      setRejectionModal({ isOpen: true, reportId: id, reason: '' });
      return;
    }

    setUpdatingId(id);
    try {
      await api.put(`/laporan/${id}/status`, { status, rejection_reason: reason });
      setLaporan(prev => prev.map(l => l.id === id ? { ...l, status, rejection_reason: reason } : l));
      setRejectionModal({ isOpen: false, reportId: null, reason: '' });
    } catch (err) { alert('Gagal update status'); }
    finally { setUpdatingId(null); }
  };


  const handleChangeRole = async (userId, newRole) => {
    setRoleChanging(true);
    try {
      await api.put(`/users/${userId}/role`, { role: newRole });
      await fetchUsers();
      setSelectedUser(prev => prev?.id === userId ? { ...prev, role: newRole } : prev);
    } catch (err) { alert('Gagal mengubah role'); }
    finally { setRoleChanging(false); }
  };

  const handleDelete = async (userId) => {
    if (!confirm('Yakin ingin hapus akun ini dari sistem?')) return;
    try {
      await api.delete(`/users/${userId}`);
      await fetchUsers();
      setSelectedUser(null);
    } catch (err) { alert('Gagal menghapus akun'); }
  };

  const getFullUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    return `http://localhost:5000${path.startsWith('/') ? path : '/' + path}`;
  };

  if (currentUser?.role !== 'superadmin') {
    return (
      <DashboardLayout>
        <div className="h-[70vh] flex flex-col items-center justify-center gap-6">
          <Shield size={64} className="text-rose-500" />
          <h2 className="text-2xl font-black uppercase tracking-tighter italic">Akses Ditolak</h2>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-xs text-center">Hanya System Owner yang dapat mengakses terminal ini.</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-12 pb-20">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-slate-500 font-bold hover:text-blue-600 transition-colors group px-4">
          <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> Kembali ke Dashboard
        </Link>
        {/* Header */}

        <header>
          <div className="flex items-center gap-4 mb-3">
            <div className="bg-indigo-600 p-3 rounded-2xl text-white shadow-xl shadow-indigo-600/30">
              <Terminal size={26} />
            </div>
            <h1 className={`text-4xl font-black italic tracking-tighter uppercase ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              Super <span className="text-indigo-600">Admin</span>
            </h1>
          </div>
          <div className="w-14 h-1 bg-yellow-400 rounded-full ml-[72px]"></div>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mt-3 ml-[72px] flex items-center gap-2">
            <ShieldCheck size={14} className="text-emerald-500" /> Panel Kontrol Utama & Keamanan Sistem
          </p>

        </header>

        {/* System Vitals */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'Total Akun Terdaftar', value: users.length, icon: <Users />, color: 'text-indigo-600', bg: 'bg-indigo-600/10' },
            { label: 'Total Laporan Masuk', value: stats.counts?.total_reports ?? 0, icon: <FileText />, color: 'text-blue-600', bg: 'bg-blue-600/10' },
            { label: 'Laporan Pending', value: stats.counts?.pending_reports ?? 0, icon: <Zap />, color: 'text-amber-500', bg: 'bg-amber-500/10' },
            { label: 'Laporan Selesai', value: stats.counts?.completed_reports ?? 0, icon: <CheckCircle2 />, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className={`p-8 rounded-[2.5rem] border ${darkMode ? 'bg-slate-900 border-white/5' : 'bg-white border-slate-100 shadow-xl shadow-slate-200/50'}`}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-6 ${stat.bg} ${stat.color}`}>
                {stat.icon}
              </div>
              <h3 className={`text-4xl font-black italic tracking-tighter mb-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                {loadingStats ? '...' : stat.value}
              </h3>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Tab Switcher */}
        <div className="flex gap-3">
          {[
            { key: 'users', label: 'Kontrol User', icon: <Users size={16} /> },
            { key: 'laporan', label: 'Moderasi Laporan', icon: <FileText size={16} /> },
          ].map(t => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`flex items-center gap-2 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all border ${
                activeTab === t.key
                  ? 'bg-indigo-600 text-white border-transparent shadow-lg shadow-indigo-600/30'
                  : darkMode ? 'bg-slate-900 border-white/5 text-slate-400 hover:text-white' : 'bg-white border-slate-100 text-slate-500 hover:border-indigo-600 hover:text-indigo-600 shadow'
              }`}
            >{t.icon}{t.label}</button>
          ))}
        </div>

        {/* Main Console Grid */}
        <div className="space-y-6">
          {activeTab === 'users' && (
            <div className="grid lg:grid-cols-3 gap-10">
              {/* User Table */}
              <div className="lg:col-span-2">
                <div className={`rounded-[3rem] border overflow-hidden ${darkMode ? 'bg-slate-900 border-white/5' : 'bg-white border-slate-100 shadow-2xl shadow-slate-200/50'}`}>
                  <div className={`p-8 border-b flex items-center justify-between ${darkMode ? 'border-white/5 bg-black/20' : 'border-slate-50 bg-slate-50/50'}`}>
                    <h2 className={`text-xl font-black italic tracking-tighter uppercase ${darkMode ? 'text-white' : 'text-slate-900'}`}>Kontrol Otoritas User</h2>
                    <span className="text-[10px] bg-indigo-600 text-white px-4 py-1.5 rounded-full font-black uppercase tracking-widest">{users.length} Akun</span>
                  </div>
                  <div className="divide-y divide-slate-50 dark:divide-white/5 overflow-y-auto max-h-[600px] custom-scrollbar">
                    {loadingUsers ? (
                      <div className="p-20 text-center">
                        <div className="w-10 h-10 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sinkronisasi node...</p>
                      </div>
                    ) : users.map((u) => {
                      const cfg = ROLE_CONFIG[u.role] || ROLE_CONFIG.user;
                      return (
                        <div key={u.id} onClick={() => setSelectedUser(u)}
                          className={`flex items-center gap-6 p-8 cursor-pointer transition-all hover:bg-indigo-600/5 ${selectedUser?.id === u.id ? 'bg-indigo-600/10' : ''}`}>
                          <div className="w-14 h-14 rounded-2xl bg-indigo-600/10 border border-indigo-600/20 overflow-hidden flex items-center justify-center shrink-0">
                            {u.photo ? <img src={getFullUrl(u.photo)} className="w-full h-full object-cover" /> : <span className="font-black text-indigo-600 text-xl">{u.name[0]}</span>}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`font-black text-sm tracking-tight truncate mb-1 ${currentUser.id === u.id ? 'text-indigo-500' : darkMode ? 'text-white' : 'text-slate-900'}`}>
                              {u.name} {currentUser.id === u.id && '(Anda)'}
                            </p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                              <Mail size={10} /> {u.email}
                            </p>
                          </div>
                          <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-xl shrink-0 ${cfg.color} ${cfg.bg}`}>{cfg.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* System Status Side Panel */}
              <div className="space-y-8">
                <div className="bg-slate-950 rounded-[3rem] overflow-hidden border border-white/5 shadow-2xl">
                  <div className="p-6 bg-black/40 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Terminal size={18} className="text-indigo-400" />
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">System Log</span>
                    </div>
                    <div className="flex gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                      <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                      <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                    </div>
                  </div>
                  <div className="p-6 space-y-3 font-mono text-[10px] max-h-[280px] overflow-y-auto custom-scrollbar">
                    {stats.recentActivity?.map((log, i) => (
                      <div key={i} className="flex gap-3">
                        <span className="text-slate-600 shrink-0">{new Date(log.timestamp).toLocaleTimeString()}</span>
                        <span className="text-emerald-400">{log.user_name}:</span>
                        <span className="text-slate-400 truncate">{log.activity}</span>
                      </div>
                    ))}
                    <div className="text-slate-600 animate-pulse">▌</div>
                  </div>
                </div>
                <div className={`p-8 rounded-[3rem] border ${darkMode ? 'bg-slate-900 border-white/5' : 'bg-white border-slate-100 shadow-xl'}`}>
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-8">Status Infrastruktur</h4>
                  <div className="space-y-6">
                    {[
                      { label: 'MySQL Database', status: 'Online', color: 'text-emerald-500', icon: <Database size={16} /> },
                      { label: 'Express API',    status: 'Active', color: 'text-emerald-500', icon: <Server size={16} /> },
                      { label: 'Auth Service',   status: 'Secure', color: 'text-emerald-500', icon: <ShieldCheck size={16} /> },
                    ].map((s, i) => (
                      <div key={i} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>{s.icon}</span>
                          <span className="text-[11px] font-black uppercase tracking-widest text-slate-500">{s.label}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                          <span className={`text-[9px] font-black uppercase tracking-widest ${s.color}`}>{s.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Laporan Moderation Tab */}
          {activeTab === 'laporan' && (
            <div className="space-y-6">
              {/* Sub-tabs */}
              <div className="flex gap-3 flex-wrap">
                {['pending','diproses','selesai','ditolak'].map(tab => {
                  const count = laporan.filter(l => l.status === tab).length;
                  const colors = { pending: 'bg-amber-500', diproses: 'bg-blue-500', selesai: 'bg-emerald-500', ditolak: 'bg-rose-500' };
                  return (
                    <button key={tab} onClick={() => setLaporanTab(tab)}
                      className={`px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all border flex items-center gap-2 ${
                        laporanTab === tab ? `${colors[tab]} text-white border-transparent` : darkMode ? 'bg-slate-900 border-white/5 text-slate-400' : 'bg-white border-slate-100 text-slate-500 shadow'
                      }`}
                    >
                      {tab} <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black ${laporanTab === tab ? 'bg-white/20' : 'bg-slate-100 dark:bg-white/10 text-slate-500'}`}>{count}</span>
                    </button>
                  );
                })}
              </div>

              {/* Report Cards */}
              {loadingLaporan ? (
                <div className="h-40 flex items-center justify-center gap-4">
                  <Loader2 className="animate-spin text-indigo-600" size={32} />
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
                  {laporan.filter(l => l.status === laporanTab).map(item => (
                    <div key={item.id} className={`rounded-[2.5rem] border overflow-hidden flex flex-col ${darkMode ? 'bg-slate-900 border-white/5' : 'bg-white border-slate-100 shadow-xl shadow-slate-200/50'}`}>
                      <div className="h-40 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        {item.images?.[0] ? (
                          <img src={getFullUrl(item.images[0])} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center"><FileText size={32} className="text-slate-300" /></div>
                        )}
                      </div>
                      <div className="p-6 flex-1 space-y-2">
                        <p className={`font-black text-sm line-clamp-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>{item.title}</p>
                        <p className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                          <UserIcon size={10} /> {item.user_name}
                          {item.location && <><MapPin size={10} /> {item.location}</>}
                        </p>
                      </div>
                      {/* Action Buttons */}
                      <div className={`p-4 border-t grid gap-2 ${darkMode ? 'border-white/5' : 'border-slate-50'}`}>
                        {item.status === 'selesai' ? (
                          <div className="flex items-center justify-center gap-2 py-2">
                             <CheckCircle2 size={16} className="text-emerald-500" />
                             <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Laporan Tuntas</span>
                          </div>
                        ) : (
                          <>
                            {item.status !== 'diproses' && (
                              <button disabled={updatingId === item.id} onClick={() => handleUpdateStatus(item.id, 'diproses')}
                                className="w-full py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest bg-blue-600/10 text-blue-600 hover:bg-blue-600 hover:text-white transition-all flex items-center justify-center gap-2">
                                <Zap size={14} /> Tandai Diproses
                              </button>
                            )}
                            <button disabled={updatingId === item.id} onClick={() => handleUpdateStatus(item.id, 'selesai')}
                              className="w-full py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest bg-emerald-600/10 text-emerald-600 hover:bg-emerald-600 hover:text-white transition-all flex items-center justify-center gap-2">
                              <CheckCircle2 size={14} /> Tandai Selesai
                            </button>
                            {item.status !== 'ditolak' && (
                              <button disabled={updatingId === item.id} onClick={() => handleUpdateStatus(item.id, 'ditolak')}
                                className="w-full py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white transition-all flex items-center justify-center gap-2">
                                <XCircle size={14} /> Tolak Laporan
                              </button>
                            )}
                          </>
                        )}
                      </div>

                    </div>
                  ))}
                  {laporan.filter(l => l.status === laporanTab).length === 0 && (
                    <div className="col-span-3 h-40 flex items-center justify-center text-slate-400 font-black uppercase tracking-widest text-xs">
                      Tidak ada laporan berstatus ini
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* User Detail Drawer */}
      <AnimatePresence>
        {selectedUser && (
          <div className="fixed inset-0 z-[100] flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedUser(null)}
              className="flex-1 bg-black/60 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className={`w-full max-w-md flex flex-col h-full shadow-2xl ${darkMode ? 'bg-slate-900' : 'bg-white'}`}
            >
              {/* Drawer Header */}
              <div className="p-8 flex items-center justify-between border-b border-white/5">
                <h3 className={`text-xl font-black italic uppercase tracking-tighter ${darkMode ? 'text-white' : 'text-slate-900'}`}>Profil Akun</h3>
                <button onClick={() => setSelectedUser(null)} className={`p-2 rounded-xl transition-all ${darkMode ? 'hover:bg-white/5 text-slate-500' : 'hover:bg-slate-50 text-slate-400'}`}>
                  <X size={22} />
                </button>
              </div>

              {/* User Profile */}
              <div className="p-10 space-y-10 flex-1 overflow-y-auto custom-scrollbar">
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 rounded-[2rem] overflow-hidden border-2 border-indigo-600/30 flex items-center justify-center bg-indigo-600/10 shrink-0">
                    {selectedUser.photo ? (
                      <img src={getFullUrl(selectedUser.photo)} className="w-full h-full object-cover" />
                    ) : (
                      <span className="font-black text-indigo-600 text-3xl">{selectedUser.name[0]}</span>
                    )}
                  </div>
                  <div>
                    <h2 className={`text-2xl font-black italic tracking-tighter ${darkMode ? 'text-white' : 'text-slate-900'}`}>{selectedUser.name}</h2>
                    <p className="text-[10px] text-blue-500 font-bold uppercase tracking-widest flex items-center gap-1 mt-1">
                      <Mail size={12} /> {selectedUser.email}
                    </p>
                  </div>
                </div>

                {/* Current Role */}
                <div className={`p-6 rounded-2xl border ${darkMode ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Peran Sistem Saat Ini</p>
                  <span className={`text-sm font-black uppercase tracking-widest ${ROLE_CONFIG[selectedUser.role]?.color}`}>
                    {ROLE_CONFIG[selectedUser.role]?.label}
                  </span>
                </div>

                {/* Change Role */}
                <div className="space-y-4">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">🛡️ Ubah Otoritas Akses</p>
                  {['user', 'admin', 'superadmin'].map((role) => {
                    const cfg = ROLE_CONFIG[role];
                    const isActive = selectedUser.role === role;
                    const isSelf = currentUser.id === selectedUser.id;
                    return (
                      <button
                        key={role}
                        disabled={isActive || isSelf || roleChanging}
                        onClick={() => handleChangeRole(selectedUser.id, role)}
                        className={`w-full py-4 px-6 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-between group ${
                          isActive
                            ? `${cfg.bg} ${cfg.color} border border-current opacity-70 cursor-default`
                            : isSelf
                            ? 'opacity-30 cursor-not-allowed bg-slate-100 dark:bg-white/5 text-slate-400'
                            : darkMode
                            ? 'bg-white/5 text-white hover:bg-indigo-600 hover:text-white'
                            : 'bg-white border border-slate-100 text-slate-700 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 shadow-sm'
                        }`}
                      >
                        {isActive ? `✓ ${cfg.label} (Aktif)` : `Jadikan ${cfg.label}`}
                        {!isActive && !isSelf && <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />}
                      </button>
                    );
                  })}
                </div>

                {/* Delete */}
                {currentUser.id !== selectedUser.id && (
                  <button
                    onClick={() => handleDelete(selectedUser.id)}
                    className="w-full py-4 px-6 rounded-2xl font-black text-xs uppercase tracking-widest bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white transition-all flex items-center justify-center gap-3"
                  >
                    <Trash2 size={16} /> Hapus Akun dari Sistem
                  </button>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
      {/* Rejection Reason Modal */}
      <AnimatePresence>
        {rejectionModal.isOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 md:p-8">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setRejectionModal({ ...rejectionModal, isOpen: false })}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className={`relative w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden ${darkMode ? 'bg-slate-900 border border-white/10' : 'bg-white border border-slate-100'}`}
            >
              <div className="p-8 md:p-10 space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
                    <XCircle size={24} />
                  </div>
                  <div>
                    <h3 className={`text-xl font-black uppercase italic tracking-tighter ${darkMode ? 'text-white' : 'text-slate-900'}`}>Tolak Laporan</h3>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Berikan alasan penolakan secara jelas</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Pilih Alasan atau Ketik Manual</label>
                  
                  {/* Presets Grid */}
                  <div className="flex flex-wrap gap-2">
                    {REJECTION_PRESETS.map((preset, pIdx) => (
                      <button
                        key={pIdx}
                        onClick={() => setRejectionModal({ ...rejectionModal, reason: preset })}
                        className={`text-left px-4 py-3 rounded-xl text-[10px] font-bold transition-all border ${
                          rejectionModal.reason === preset 
                            ? 'bg-rose-500 text-white border-transparent shadow-lg shadow-rose-500/20' 
                            : darkMode ? 'bg-white/5 border-white/5 text-slate-400 hover:text-white' : 'bg-slate-50 border-slate-100 text-slate-600 hover:border-rose-500'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>

                  <textarea 
                    rows={3}
                    className={`w-full px-6 py-4 rounded-2xl outline-none transition-all font-bold border-2 ${darkMode ? 'bg-white/5 border-transparent focus:border-rose-500 text-white' : 'bg-slate-50 border-transparent focus:border-rose-500 text-slate-900'}`}
                    placeholder="Atau ketik alasan kustom di sini..."
                    value={rejectionModal.reason}
                    onChange={(e) => setRejectionModal({ ...rejectionModal, reason: e.target.value })}
                  />
                </div>


                <div className="flex gap-4 pt-2">
                  <button 
                    onClick={() => setRejectionModal({ ...rejectionModal, isOpen: false })}
                    className={`flex-1 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${darkMode ? 'bg-white/5 text-white/40' : 'bg-slate-100 text-slate-500'}`}
                  >
                    Batal
                  </button>
                  <button 
                    disabled={!rejectionModal.reason.trim() || updatingId}
                    onClick={() => handleUpdateStatus(rejectionModal.reportId, 'ditolak', rejectionModal.reason)}
                    className="flex-1 py-4 bg-rose-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-rose-500/30 active:scale-95 transition-all disabled:opacity-50"
                  >
                    {updatingId ? 'Memproses...' : 'Tolak Laporan'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}
