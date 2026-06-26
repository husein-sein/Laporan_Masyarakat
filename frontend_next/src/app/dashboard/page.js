'use client';
import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import DashboardLayout from '@/components/DashboardLayout';
import { 
  FileText, 
  PlusCircle,
  Clock, 
  CheckCircle2, 
  XCircle, 
  ArrowUpRight,
  AlertCircle,
  ShieldCheck,
  Activity,
  ChevronRight,
  Zap,
  LayoutDashboard,
  Bell,
  User
} from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';

export default function Dashboard() {
  const [stats, setStats] = useState({ 
    counts: { total_reports: 0, pending_reports: 0, process_reports: 0, completed_reports: 0, rejected_reports: 0, total_users: 0 },
    recentActivity: [] 
  });
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { darkMode } = useTheme();

  useEffect(() => {
    if (user) fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      const res = await api.get('/laporan/stats');
      setStats(res.data.data);
    } catch (err) {
      console.error("Gagal mengambil statistik:", err);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { name: 'TOTAL LAPORAN', value: stats.counts.total_reports, icon: <FileText size={24} />, color: 'bg-blue-600', shadow: 'shadow-blue-600/20' },
    { name: 'MENUNGGU', value: stats.counts.pending_reports, icon: <Clock size={24} />, color: 'bg-yellow-500', shadow: 'shadow-yellow-500/20' },
    { name: 'DIPROSES', value: stats.counts.process_reports, icon: <Zap size={24} />, color: 'bg-cyan-500', shadow: 'shadow-cyan-500/20' },
    { name: 'SELESAI', value: stats.counts.completed_reports, icon: <CheckCircle2 size={24} />, color: 'bg-emerald-500', shadow: 'shadow-emerald-500/20' },
    { name: 'DITOLAK', value: stats.counts.rejected_reports, icon: <XCircle size={24} />, color: 'bg-rose-500', shadow: 'shadow-rose-500/20' },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-12">
        {/* Hero Welcome Card - Premium Style */}
        <div className="relative overflow-hidden group">
           <div className={`absolute inset-0 rounded-[1.5rem] md:rounded-[3rem] -rotate-1 group-hover:rotate-0 transition-transform duration-500 ${darkMode ? 'bg-blue-600' : 'bg-blue-600/20'}`}></div>
           <div className={`relative rounded-[1.5rem] md:rounded-[3rem] p-6 md:p-16 border transition-all ${darkMode ? 'bg-slate-900 border-white/10 shadow-2xl' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'}`}>
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 md:gap-10">
                 <div className="space-y-3 md:space-y-4">
                    <motion.h1 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`text-2xl md:text-6xl font-black tracking-tighter uppercase italic leading-none ${darkMode ? 'text-white' : 'text-slate-900'}`}
                    >
                      Halo, <span className="text-blue-600 underline decoration-yellow-400">{user?.name}</span>
                    </motion.h1>
                    <p className={`text-sm md:text-xl font-bold uppercase tracking-widest ${darkMode ? 'text-white/40' : 'text-slate-500'}`}>
                       Selamat datang kembali di {user?.role === 'user' ? 'Dashboard Pengaduan' : <><span className={darkMode ? 'text-white' : 'text-blue-600'}>PENGADUAN</span> MASYARAKAT</>}
                    </p>
                 </div>
                 <Link href="/dashboard/laporan/baru" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-4 md:px-10 md:py-5 rounded-xl md:rounded-2xl font-black text-base md:text-xl shadow-xl shadow-blue-600/30 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-3 md:gap-4 group/btn uppercase italic tracking-tighter">
                    <PlusCircle size={24} className="md:w-7 md:h-7" />
                    <span>Buat Laporan Baru</span>
                    <ArrowUpRight size={20} className="md:w-6 md:h-6 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform" />
                 </Link>
              </div>
              
              {/* Decorative Background Elements */}
              <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none"></div>
              <Activity className={`absolute top-10 right-10 w-20 h-20 md:w-40 md:h-40 -rotate-12 ${darkMode ? 'text-white/5' : 'text-blue-600/5'}`} />
           </div>
        </div>

        {/* Dynamic Stats Grid - Only show for Admin/Superadmin */}
        {user?.role !== 'user' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-8">
            {statCards.map((stat, i) => (
              <motion.div 
                key={stat.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="relative bg-white dark:bg-slate-900 p-6 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-xl shadow-slate-200/50 dark:shadow-none hover:-translate-y-2 transition-all group overflow-hidden"
              >
                <div className={`w-12 h-12 md:w-14 md:h-14 rounded-xl md:rounded-2xl flex items-center justify-center mb-6 md:mb-8 ${stat.color} text-white shadow-lg ${stat.shadow} group-hover:scale-110 transition-transform`}>
                  {stat.icon}
                </div>
                <p className="text-slate-500 dark:text-slate-500 font-black text-[9px] md:text-[10px] tracking-[0.3em] uppercase mb-2">{stat.name}</p>
                <h3 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tighter italic">
                  {loading ? <div className="w-16 h-10 bg-slate-100 dark:bg-slate-800 animate-pulse rounded-xl"></div> : stat.value}
                </h3>
                
                <div className={`absolute -bottom-4 -right-4 w-20 h-20 rounded-full ${stat.color} opacity-0 group-hover:opacity-10 blur-2xl transition-opacity`}></div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-8 md:gap-10">
           {/* Recent Reports Section */}
           <div className="lg:col-span-2">
              <div className="bg-white dark:bg-slate-900 rounded-[1.5rem] md:rounded-[3rem] border border-slate-100 dark:border-white/5 shadow-2xl shadow-slate-200/50 dark:shadow-none overflow-hidden h-full">
                 <div className="p-6 md:p-10 border-b border-slate-50 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                       <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-tight flex items-center gap-3 md:gap-4">
                          <FileText className="text-blue-600" size={24} />
                          {user?.role === 'user' ? 'Status Laporan Saya' : 'Aktivitas Terbaru'}
                       </h2>
                       <div className="w-10 md:w-12 h-1 bg-yellow-400 rounded-full mt-1"></div>
                    </div>
                    <Link href="/dashboard/feed" className="bg-slate-100 dark:bg-white/5 text-slate-900 dark:text-white px-5 py-2.5 md:px-6 md:py-3 rounded-lg md:rounded-xl font-black text-[9px] md:text-[10px] uppercase tracking-[0.2em] hover:bg-blue-600 hover:text-white transition-all text-center">Lihat Semua</Link>
                 </div>
                 
                 <div className="divide-y divide-slate-50 dark:divide-white/5">
                    {loading ? (
                       <div className="p-20 md:p-32 text-center">
                          <div className="w-10 h-10 md:w-12 md:h-12 border-4 border-blue-600/10 border-t-blue-600 rounded-full animate-spin mx-auto mb-6"></div>
                          <p className="text-[10px] md:text-xs font-black uppercase tracking-widest text-slate-400">Menyinkronkan data...</p>
                       </div>
                    ) : stats.recentActivity.length === 0 ? (
                       <div className="p-20 md:p-32 text-center flex flex-col items-center gap-4 md:gap-6">
                          <div className="w-16 h-16 md:w-20 md:h-20 bg-slate-50 dark:bg-white/5 rounded-2xl md:rounded-[2.5rem] flex items-center justify-center">
                             <AlertCircle size={32} />
                          </div>
                          <p className="text-xs md:text-sm font-black uppercase tracking-widest text-slate-400">Belum ada laporan tercatat</p>
                       </div>
                    ) : (
                       stats.recentActivity.map((item) => (
                          <div key={item.id} className="p-6 md:p-8 hover:bg-blue-600/5 transition-all flex items-center gap-4 md:gap-8 group">
                             <div className={`w-12 h-12 md:w-16 md:h-16 rounded-xl md:rounded-2xl flex items-center justify-center transition-all shrink-0 ${
                                item.status === 'selesai' ? 'bg-emerald-500/10 text-emerald-500 group-hover:bg-emerald-500' :
                                item.status === 'diproses' ? 'bg-blue-500/10 text-blue-500 group-hover:bg-blue-500' :
                                item.status === 'ditolak' ? 'bg-rose-500/10 text-rose-500 group-hover:bg-rose-500' :
                                'bg-amber-500/10 text-amber-500 group-hover:bg-amber-500'
                             } group-hover:text-white`}>
                                {item.status === 'selesai' ? <CheckCircle2 size={20} /> : 
                                 item.status === 'ditolak' ? <XCircle size={20} /> : 
                                 <FileText size={20} />}
                             </div>
                             <div className="flex-1 min-w-0">
                                <div className="flex flex-col md:flex-row md:items-center justify-between mb-1 md:mb-2">
                                   <p className="text-base md:text-lg font-black text-slate-900 dark:text-white tracking-tight truncate pr-2 md:pr-4">{item.title || item.activity}</p>
                                   <span className={`w-fit px-2 py-0.5 md:px-3 md:py-1 rounded md:rounded-lg text-[8px] md:text-[9px] font-black uppercase tracking-widest ${
                                     item.status === 'selesai' ? 'bg-emerald-500/10 text-emerald-500' :
                                     item.status === 'diproses' ? 'bg-blue-500/10 text-blue-500' :
                                     item.status === 'ditolak' ? 'bg-rose-500/10 text-rose-500' :
                                     'bg-amber-500/10 text-amber-500'
                                   }`}>
                                     {item.status || 'system'}
                                   </span>
                                </div>
                                <p className="text-[10px] md:text-sm font-bold text-slate-500 dark:text-slate-500 flex items-center flex-wrap gap-x-2 gap-y-1 uppercase tracking-wide">
                                   <span className="text-blue-600 font-black">{item.user_name || 'System'}</span> • <span className="text-blue-500/50">{item.category_name}</span> • {new Date(item.created_at || item.timestamp).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                                </p>
                             </div>
                             <Link href={item.id ? `/dashboard/laporan/${item.id}` : '#'} className="text-slate-300 dark:text-slate-700 group-hover:text-blue-600 group-hover:translate-x-2 transition-all">
                               <ChevronRight size={20} />
                             </Link>
                          </div>
                       ))
                    )}
                 </div>
              </div>
           </div>

           {/* Security Panel & System Status */}
           <div className="space-y-8 md:space-y-10">
              <div className="bg-blue-600 rounded-[1.5rem] md:rounded-[3rem] p-6 md:p-10 text-white shadow-2xl shadow-blue-600/30 relative overflow-hidden group">
                 <div className="relative z-10">
                    <div className="w-12 h-12 md:w-16 md:h-16 bg-white/20 rounded-xl md:rounded-2xl flex items-center justify-center mb-6 md:mb-8 border border-white/20 group-hover:rotate-12 transition-transform">
                       <ShieldCheck size={28} />
                    </div>
                    <h3 className="text-xl md:text-3xl font-black mb-3 md:mb-4 tracking-tighter uppercase italic">Sistem Terverifikasi</h3>
                    <p className="text-blue-100 font-medium leading-relaxed mb-8 md:mb-10 text-sm md:text-lg">Setiap laporan Anda diproses melalui sistem yang aman dan terenkripsi.</p>
                    <Link href="/help" className="inline-flex items-center gap-3 bg-white text-blue-600 px-6 py-3 md:px-8 md:py-4 rounded-lg md:rounded-xl font-black text-[10px] uppercase tracking-widest hover:scale-105 active:scale-95 transition-all">
                       Verifikasi <span className="hidden sm:inline">Keamanan</span> <ShieldCheck size={14} />
                    </Link>
                 </div>
                 <ShieldCheck size={220} className="absolute -bottom-10 -right-10 text-white opacity-5 rotate-12 pointer-events-none" />
              </div>

              <div className="bg-white dark:bg-slate-900 p-6 md:p-10 rounded-[1.5rem] md:rounded-[3rem] border border-slate-100 dark:border-white/5 shadow-2xl shadow-slate-200/50 dark:shadow-none">
                 <div className="flex items-center justify-between mb-6 md:mb-8">
                    <h4 className="font-black text-slate-900 dark:text-white uppercase tracking-[0.2em] text-[9px] md:text-[10px]">Status Operasional</h4>
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></div>
                 </div>
                 <div className="space-y-4 md:space-y-6">
                    <div className="h-3 md:h-4 bg-slate-50 dark:bg-black/50 rounded-full overflow-hidden border border-slate-100 dark:border-white/5">
                       <motion.div initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 2 }} className="h-full bg-gradient-to-r from-blue-600 to-emerald-500" />
                    </div>
                    <div className="flex justify-between items-center">
                       <span className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest">Sistem Normal</span>
                       <span className="text-[9px] md:text-[10px] font-black text-emerald-500 uppercase tracking-widest">99.9% Uptime</span>
                    </div>
                 </div>
                 
                 <div className="mt-8 md:mt-10 pt-6 md:pt-8 border-t border-slate-50 dark:border-white/5 flex items-center gap-3 md:gap-4">
                    <div className="w-10 h-10 rounded-lg md:rounded-xl bg-slate-50 dark:bg-white/5 flex items-center justify-center text-slate-400">
                       <Bell size={18} />
                    </div>
                    <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest leading-relaxed">Pembaruan sistem terakhir: <br /><span className="text-slate-900 dark:text-white">Hari ini, 04:20 WIB</span></p>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
