'use client';
import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import DashboardLayout from '@/components/DashboardLayout';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, FileText, Clock, CheckCircle2, XCircle,
  AlertCircle, Zap, User as UserIcon, MapPin, Eye,
  Tag, Calendar, ThumbsUp, Loader2, ChevronLeft
} from 'lucide-react';
import Link from 'next/link';

const REJECTION_PRESETS = [
  "Bukti foto kurang jelas atau buram",
  "Laporan tidak sesuai dengan kategori",
  "Lokasi kejadian tidak spesifik atau salah",
  "Laporan mengandung konten tidak pantas/hoaks",
  "Laporan duplikat atau sudah pernah dilaporkan"
];

const STATUS_CONFIG = {

  pending:  { label: 'Menunggu',  color: 'bg-amber-500',   text: 'text-amber-600',   bg: 'bg-amber-50 dark:bg-amber-500/10' },
  diproses: { label: 'Diproses',  color: 'bg-blue-500',    text: 'text-blue-600',    bg: 'bg-blue-50 dark:bg-blue-500/10' },
  selesai:  { label: 'Selesai',   color: 'bg-emerald-500', text: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
  ditolak:  { label: 'Ditolak',   color: 'bg-rose-500',    text: 'text-rose-600',    bg: 'bg-rose-50 dark:bg-rose-500/10' },
};

export default function AdminPanel() {
  const { user } = useAuth();
  const { darkMode } = useTheme();
  const [laporan, setLaporan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null); // id of report being updated
  const [activeTab, setActiveTab] = useState('pending');
  const [rejectionModal, setRejectionModal] = useState({ isOpen: false, reportId: null, reason: '' });


  useEffect(() => { fetchLaporan(); }, []);

  const fetchLaporan = async () => {
    setLoading(true);
    try {
      const res = await api.get('/laporan');
      setLaporan(res.data.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleUpdateStatus = async (id, newStatus, reason = null) => {
    if (newStatus === 'ditolak' && !reason) {
      setRejectionModal({ isOpen: true, reportId: id, reason: '' });
      return;
    }

    setUpdating(id);
    try {
      await api.put(`/laporan/${id}/status`, { status: newStatus, rejection_reason: reason });
      setLaporan(prev => prev.map(l => l.id === id ? { ...l, status: newStatus, rejection_reason: reason } : l));
      setRejectionModal({ isOpen: false, reportId: null, reason: '' });
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Error tidak diketahui';
      alert(`Gagal: ${msg}`);
      console.error('Status update error:', err.response?.status, msg);
    } finally {
      setUpdating(null);
    }
  };


  const getFullUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    return `http://localhost:5000${path.startsWith('/') ? path : '/' + path}`;
  };

  if (user?.role === 'user') {
    return (
      <DashboardLayout>
        <div className="h-[70vh] flex flex-col items-center justify-center gap-6">
          <AlertCircle size={64} className="text-rose-500" />
          <h2 className="text-2xl font-black uppercase tracking-tighter italic">Akses Terbatas</h2>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Hanya Administrator yang dapat mengakses panel ini.</p>
        </div>
      </DashboardLayout>
    );
  }

  const tabs = ['pending', 'diproses', 'selesai', 'ditolak'];
  const filtered = laporan.filter(l => l.status === activeTab);
  const counts = Object.fromEntries(tabs.map(t => [t, laporan.filter(l => l.status === t).length]));

  return (
    <DashboardLayout>
      <div className="space-y-10 pb-20">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-slate-500 font-bold hover:text-blue-600 transition-colors group px-4">
          <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> Kembali ke Dashboard
        </Link>
        {/* Header */}
        <header>
          <div className="flex items-center gap-4 mb-3">
            <div className="bg-blue-600 p-3 rounded-2xl text-white shadow-xl shadow-blue-600/30">
              <LayoutDashboard size={26} />
            </div>
            <h1 className={`text-4xl font-black italic tracking-tighter uppercase ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              Moderasi <span className="text-blue-600">Laporan</span>
            </h1>
          </div>
          <div className="w-14 h-1 bg-yellow-400 rounded-full ml-[72px]"></div>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mt-3 ml-[72px]">Panel Manajemen Laporan Masyarakat</p>

        </header>

        {/* Tab Selector — each tab = status filter */}
        <div className="flex gap-3 flex-wrap">
          {tabs.map(tab => {
            const cfg = STATUS_CONFIG[tab];
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex items-center gap-3 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all border ${
                  isActive
                    ? `${cfg.color} text-white border-transparent shadow-lg`
                    : darkMode
                    ? 'bg-slate-900 border-white/5 text-slate-400 hover:text-white'
                    : 'bg-white border-slate-100 text-slate-500 hover:border-blue-600 hover:text-blue-600 shadow'
                }`}
              >
                {tab === 'pending'  && <Clock size={16} />}
                {tab === 'diproses' && <Zap size={16} />}
                {tab === 'selesai'  && <CheckCircle2 size={16} />}
                {tab === 'ditolak'  && <XCircle size={16} />}
                {cfg.label}
                <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black ${isActive ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-white/10 text-slate-500'}`}>
                  {counts[tab]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Report Cards Grid */}
        {loading ? (
          <div className="h-60 flex flex-col items-center justify-center gap-4">
            <Loader2 className="animate-spin text-blue-600" size={40} />
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Memuat data laporan...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="h-60 flex flex-col items-center justify-center gap-4">
            <div className={`w-20 h-20 rounded-[2.5rem] flex items-center justify-center ${darkMode ? 'bg-white/5' : 'bg-slate-50'}`}>
              <FileText size={36} className="text-slate-300" />
            </div>
            <p className="text-slate-400 font-black uppercase tracking-widest text-xs">Tidak ada laporan berstatus "{STATUS_CONFIG[activeTab].label}"</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
            <AnimatePresence mode="popLayout">
              {filtered.map((item, idx) => {
                const isUpdating = updating === item.id;
                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ delay: idx * 0.05 }}
                    className={`rounded-[2.5rem] border overflow-hidden flex flex-col transition-all ${
                      darkMode ? 'bg-slate-900 border-white/5 shadow-black/40' : 'bg-white border-slate-100 shadow-xl shadow-slate-200/50'
                    } ${isUpdating ? 'opacity-60 scale-[0.98]' : ''}`}
                  >
                    {/* Report Image */}
                    <div className="relative h-44 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      {item.images?.[0] ? (
                        <img src={getFullUrl(item.images[0])} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <FileText size={40} className="text-slate-300" />
                        </div>
                      )}
                      {/* Priority badge */}
                      <div className="absolute top-4 left-4 flex gap-2">
                        <span className={`px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-widest backdrop-blur-md border border-white/20 ${
                          item.priority === 'high' ? 'bg-rose-500/80 text-white' :
                          item.priority === 'medium' ? 'bg-amber-500/80 text-white' :
                          'bg-slate-600/80 text-white'
                        }`}>{item.priority || 'low'}</span>
                      </div>
                      <Link
                        href={`/dashboard/laporan/${item.id}`}
                        className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-black/30 backdrop-blur-md text-white flex items-center justify-center hover:bg-blue-600 transition-all"
                        onClick={e => e.stopPropagation()}
                      >
                        <Eye size={16} />
                      </Link>
                    </div>

                    {/* Report Info */}
                    <div className="p-6 flex-1 space-y-4">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[9px] font-black text-blue-600 bg-blue-50 dark:bg-blue-600/10 px-2.5 py-1 rounded-lg uppercase tracking-widest">{item.category_name}</span>
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                          <Calendar size={10} /> {new Date(item.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                        </span>
                      </div>

                      <h3 className={`font-black text-base leading-tight line-clamp-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                        {item.title}
                      </h3>

                      <p className={`text-xs leading-relaxed line-clamp-2 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                        {item.description}
                      </p>

                      <div className="flex items-center gap-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        <span className="flex items-center gap-1"><UserIcon size={11} /> {item.user_name}</span>
                        {item.location && <span className="flex items-center gap-1"><MapPin size={11} /> {item.location}</span>}
                      </div>
                    </div>

                    {/* Action Buttons — The key feature! */}
                    {item.status !== 'selesai' && (
                      <div className={`p-4 border-t grid gap-2 ${darkMode ? 'border-white/5' : 'border-slate-50'}`}>
                        {item.status !== 'diproses' && (
                          <button
                            disabled={isUpdating}
                            onClick={() => handleUpdateStatus(item.id, 'diproses')}
                            className="w-full py-3 px-4 rounded-2xl font-black text-[10px] uppercase tracking-widest bg-blue-600/10 text-blue-600 hover:bg-blue-600 hover:text-white transition-all flex items-center justify-center gap-2"
                          >
                            <Zap size={14} /> {isUpdating ? 'Memproses...' : 'Tandai Diproses'}
                          </button>
                        )}
                        <button
                          disabled={isUpdating}
                          onClick={() => handleUpdateStatus(item.id, 'selesai')}
                          className="w-full py-3 px-4 rounded-2xl font-black text-[10px] uppercase tracking-widest bg-emerald-600/10 text-emerald-600 hover:bg-emerald-600 hover:text-white transition-all flex items-center justify-center gap-2"
                        >
                          <CheckCircle2 size={14} /> {isUpdating ? 'Memproses...' : 'Tandai Selesai'}
                        </button>
                        {item.status !== 'ditolak' && (
                          <button
                            disabled={isUpdating}
                            onClick={() => handleUpdateStatus(item.id, 'ditolak')}
                            className="w-full py-3 px-4 rounded-2xl font-black text-[10px] uppercase tracking-widest bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white transition-all flex items-center justify-center gap-2"
                          >
                            <XCircle size={14} /> {isUpdating ? 'Memproses...' : 'Tolak Laporan'}
                          </button>
                        )}
                        {item.status === 'ditolak' && (
                          <button
                            disabled={isUpdating}
                            onClick={() => handleUpdateStatus(item.id, 'pending')}
                            className="w-full py-3 px-4 rounded-2xl font-black text-[10px] uppercase tracking-widest bg-amber-500/10 text-amber-500 hover:bg-amber-500 hover:text-white transition-all flex items-center justify-center gap-2"
                          >
                            <Clock size={14} /> Kembalikan ke Pending
                          </button>
                        )}
                      </div>
                    )}
                    
                    {item.status === 'selesai' && (
                      <div className={`p-6 border-t flex items-center justify-center gap-2 ${darkMode ? 'border-white/5' : 'border-slate-50'}`}>
                        <CheckCircle2 size={16} className="text-emerald-500" />
                        <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Laporan ini telah selesai ditangani</span>
                      </div>
                    )}

                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Rejection Reason Modal */}
      <AnimatePresence>
        {rejectionModal.isOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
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
                    <AlertCircle size={24} />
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
                    disabled={!rejectionModal.reason.trim() || updating}
                    onClick={() => handleUpdateStatus(rejectionModal.reportId, 'ditolak', rejectionModal.reason)}
                    className="flex-1 py-4 bg-rose-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-rose-500/30 active:scale-95 transition-all disabled:opacity-50"
                  >
                    {updating ? 'Memproses...' : 'Tolak Laporan'}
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
