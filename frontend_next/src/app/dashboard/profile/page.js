'use client';
import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import api from '@/lib/api';
import DashboardLayout from '@/components/DashboardLayout';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, 
  Mail, 
  Shield, 
  Calendar, 
  Edit3, 
  Save,
  Lock,
  Camera,
  Plus,
  FileText,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  XCircle,
  Activity,
  Image as ImageIcon,
  CheckCircle2,
  Settings,
  ArrowUpRight,
  Loader2,
  Upload,
  AlertCircle,
  ThumbsUp,
  MessageCircle
} from 'lucide-react';
import Link from 'next/link';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const { darkMode } = useTheme();
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    currentPassword: '',
    newPassword: '',
  });
  
  // States for file management
  const [photoFile, setPhotoFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);

  const photoInputRef = useRef(null);
  const coverInputRef = useRef(null);

  // Initialize previews from user data
  useEffect(() => {
    if (user) {
      setPhotoPreview(user.photo);
      setCoverPreview(user.cover);
      setFormData(prev => ({ ...prev, name: user.name }));
    }
  }, [user]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = new FormData();
      data.append('name', formData.name);
      if (formData.currentPassword) data.append('currentPassword', formData.currentPassword);
      if (formData.newPassword) data.append('newPassword', formData.newPassword);
      if (photoFile) data.append('photo', photoFile);
      if (coverFile) data.append('cover', coverFile);

      await api.put('/users/profile', data);

      // Refresh user data globally
      const userRes = await api.get('/auth/me');
      setUser(userRes.data.data);
      
      alert('Profil berhasil diperbarui!');
      setEditing(false);
      setPhotoFile(null);
      setCoverFile(null);
    } catch (err) {
      console.error("Update Profile Error:", err.response?.data || err);
      alert(err.response?.data?.message || 'Gagal memperbarui profil. Pastikan file tidak terlalu besar.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File terlalu besar. Maksimal 5MB bro.');
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    if (type === 'photo') {
      setPhotoFile(file);
      setPhotoPreview(previewUrl);
    } else {
      setCoverFile(file);
      setCoverPreview(previewUrl);
    }
  };

  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0, rejected: 0 });
  const [reports, setReports] = useState([]);

  useEffect(() => {
    if (user) {
      fetchStats();
      fetchRecentReports();
    }
  }, [user]);

  const fetchStats = async () => {
    try {
      const res = await api.get('/laporan/stats');
      const counts = res.data.data.counts;
      setStats({
        total: counts.total_reports,
        completed: counts.completed_reports,
        pending: counts.pending_reports + counts.process_reports,
        rejected: counts.rejected_reports,
      });
    } catch (err) {}
  };

  const fetchRecentReports = async () => {
    try {
      const res = await api.get(`/laporan?user_id=${user.id}`);
      setReports(res.data.data || []);
    } catch (err) {}
  };

  const getFullUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http') || path.startsWith('blob:') || path.startsWith('data:')) return path;
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `http://localhost:5000${cleanPath}`;
  };

  // Animation Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { type: 'spring', stiffness: 100, damping: 15 }
    }
  };

  const headerVariants = {
    hidden: { opacity: 0, scale: 0.95, y: -20 },
    visible: { 
      opacity: 1, 
      scale: 1, 
      y: 0,
      transition: { type: 'spring', stiffness: 100, damping: 20 }
    }
  };

  if (!user) return null;

  return (
    <DashboardLayout>
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-6xl mx-auto space-y-10 pb-20"
      >
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-slate-500 font-bold hover:text-blue-600 transition-colors group px-4">
          <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> Kembali ke Dashboard
        </Link>
        {/* Profile Header Card */}
        <motion.div variants={headerVariants} className="relative">
           {/* Decorative background element */}
           <div className={`absolute inset-0 rounded-[3rem] translate-y-4 scale-[0.98] blur-2xl opacity-20 ${darkMode ? 'bg-blue-600' : 'bg-blue-400'}`}></div>
           
           <div className={`relative rounded-[3rem] border overflow-hidden shadow-2xl transition-all duration-500 ${darkMode ? 'bg-slate-900 border-white/10 shadow-black/40' : 'bg-white border-slate-200 shadow-slate-200/50'}`}>
              
              {/* Cover Image Section */}
              <div className="h-56 md:h-72 w-full relative overflow-hidden group/cover">
                 {coverPreview ? (
                   <motion.img 
                     initial={{ scale: 1.1 }}
                     animate={{ scale: 1 }}
                     transition={{ duration: 1.5 }}
                     src={getFullUrl(coverPreview)} 
                     className="w-full h-full object-cover group-hover/cover:scale-105 transition-transform duration-1000" 
                   />
                 ) : (
                   <div className={`w-full h-full bg-gradient-to-br ${darkMode ? 'from-slate-800 via-blue-900 to-slate-900' : 'from-blue-600 via-indigo-500 to-blue-400'}`}>
                      {/* Abstract pattern overlay */}
                      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
                   </div>
                 )}
                 <div className={`absolute inset-0 bg-gradient-to-t ${darkMode ? 'from-slate-900 via-slate-900/40' : 'from-white via-white/20'} to-transparent`}></div>
                 
                 <button 
                   onClick={() => coverInputRef.current.click()}
                   className="absolute top-6 right-6 bg-white/10 backdrop-blur-xl p-3 rounded-2xl border border-white/20 text-white hover:bg-white/30 transition-all active:scale-95 z-20 group"
                   title="Ubah Sampul"
                 >
                    <ImageIcon size={20} className="group-hover:rotate-12 transition-transform" />
                 </button>
                 <input type="file" ref={coverInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, 'cover')} />
              </div>

              {/* Profile Info Section */}
              <div className="px-6 md:px-12 pb-10 flex flex-col md:flex-row items-center md:items-end gap-8 -mt-20 md:-mt-24 relative z-10">
                 {/* Avatar Container */}
                 <motion.div 
                   whileHover={{ scale: 1.05 }}
                   transition={{ type: 'spring', stiffness: 300 }}
                   className="relative"
                 >
                    <div className={`w-40 h-40 md:w-48 md:h-48 rounded-[2.5rem] border-[6px] shadow-2xl overflow-hidden flex items-center justify-center transition-all duration-500 ${darkMode ? 'bg-slate-800 border-slate-900' : 'bg-white border-white'}`}>
                       {photoPreview ? (
                         <img src={getFullUrl(photoPreview)} className="w-full h-full object-cover" key={photoPreview} />
                       ) : (
                         <div className="w-full h-full bg-blue-600 text-white text-6xl font-black flex items-center justify-center italic tracking-tighter uppercase">
                            {user.name.charAt(0)}
                         </div>
                       )}
                    </div>
                    <button 
                      onClick={() => photoInputRef.current.click()}
                      className="absolute bottom-1 right-1 bg-yellow-400 text-black p-3.5 rounded-2xl shadow-xl hover:scale-110 active:scale-90 transition-all border-4 border-white dark:border-slate-900 z-20"
                    >
                       <Camera size={18} />
                    </button>
                    <input type="file" ref={photoInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, 'photo')} />
                 </motion.div>

                 {/* Identity Text */}
                 <div className="flex-1 text-center md:text-left space-y-3 pb-2">
                    <div className="space-y-0.5">
                       <h2 className={`text-3xl md:text-5xl font-black tracking-tight uppercase ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                         {user.name}
                       </h2>
                       <div className="flex items-center justify-center md:justify-start gap-2">
                          <p className="text-blue-500 font-bold uppercase tracking-widest text-[10px] md:text-xs">{user.email}</p>
                          <div className="w-1 h-1 rounded-full bg-slate-300"></div>
                          <span className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">{user.role}</span>
                       </div>
                    </div>
                    
                    <div className="flex flex-wrap justify-center md:justify-start gap-3">
                       <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border flex items-center gap-2 ${darkMode ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-emerald-50 bg-emerald-500/5 text-emerald-600 border-emerald-100'}`}>
                          <ShieldCheck size={12} /> TERVERIFIKASI
                       </span>
                    </div>
                 </div>

                 {/* Action Buttons */}
                 <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                    <AnimatePresence>
                      {(photoFile || coverFile) && (
                         <motion.button 
                           initial={{ opacity: 0, scale: 0.8 }}
                           animate={{ opacity: 1, scale: 1 }}
                           exit={{ opacity: 0, scale: 0.8 }}
                           onClick={handleUpdate}
                           disabled={loading}
                           className="flex-1 sm:flex-none bg-emerald-500 text-white px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-emerald-600 active:scale-95 shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
                         >
                            {loading ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />} SIMPAN PERUBAHAN
                         </motion.button>
                      )}
                    </AnimatePresence>
                    <button 
                      onClick={() => setEditing(!editing)}
                      className={`flex-1 sm:flex-none px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:scale-105 active:scale-95 shadow-lg transition-all flex items-center justify-center gap-2 ${darkMode ? 'bg-white text-blue-900' : 'bg-slate-900 text-white'}`}
                    >
                       <Settings size={16} /> {editing ? 'TUTUP PANEL' : 'PENGATURAN'}
                    </button>
                 </div>
              </div>
           </div>
        </motion.div>

        {/* Profile Grid - STATS & FORMS */}
        <div className="grid lg:grid-cols-3 gap-12">
           <div className="lg:col-span-2 space-y-12">
              
              {/* Stats Cards */}
              {user.role !== 'user' && (
                <motion.div 
                  variants={containerVariants}
                  className="grid grid-cols-2 md:grid-cols-4 gap-6"
                >
                   {[
                     { label: 'TOTAL LAPORAN', val: stats.total, color: 'text-blue-500', icon: <FileText size={20} />, bg: 'bg-blue-500/5' },
                     { label: 'LAPORAN TUNTAS', val: stats.completed, color: 'text-emerald-500', icon: <CheckCircle2 size={20} />, bg: 'bg-emerald-500/5' },
                     { label: 'DALAM PROSES', val: stats.pending, color: 'text-yellow-500', icon: <Activity size={20} />, bg: 'bg-yellow-500/5' },
                     { label: 'DITOLAK', val: stats.rejected, color: 'text-rose-500', icon: <XCircle size={20} />, bg: 'bg-rose-500/5' },
                   ].map((s, i) => (
                     <motion.div 
                       key={i} 
                       variants={itemVariants}
                       whileHover={{ y: -10, scale: 1.02 }}
                       className={`p-8 rounded-[2.5rem] border shadow-xl flex flex-col items-center text-center group transition-all duration-500 ${darkMode ? 'bg-slate-900 border-white/5 shadow-none' : 'bg-white border-slate-100 shadow-slate-200/50'}`}
                     >
                        <div className={`w-14 h-14 rounded-2xl ${s.bg} ${s.color} flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-6 transition-all`}>
                           {s.icon}
                        </div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 leading-none">{s.label}</p>
                        <p className={`text-4xl font-black italic tracking-tighter ${s.color}`}>{s.val}</p>
                     </motion.div>
                   ))}
                </motion.div>
              )}

              {/* Edit Form */}
              <AnimatePresence mode="wait">
                {editing && (
                  <motion.div 
                    initial={{ opacity: 0, y: 20, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, y: 20, height: 0 }}
                    transition={{ type: 'spring', stiffness: 100, damping: 20 }}
                    className="overflow-hidden"
                  >
                    <div className={`p-12 rounded-[3rem] border shadow-2xl relative overflow-hidden transition-colors duration-500 ${darkMode ? 'bg-slate-900 border-blue-600/30' : 'bg-white border-blue-100'}`}>
                       <h3 className={`text-3xl font-black uppercase italic tracking-tighter mb-10 flex items-center gap-4 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                          <Edit3 className="text-blue-600" size={32} />
                          UBAH DATA PUBLIK
                       </h3>
                       <form onSubmit={handleUpdate} className="grid md:grid-cols-2 gap-10">
                          <div className="space-y-8">
                             <div className="space-y-3">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nama Lengkap</label>
                                <input type="text" className={`w-full px-6 py-4 rounded-2xl outline-none transition-all font-bold border-2 ${darkMode ? 'bg-white/5 border-transparent focus:border-blue-600 text-white' : 'bg-slate-50 border-transparent focus:border-blue-600 text-slate-900'}`} value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
                             </div>
                             <div className={`p-8 rounded-3xl border border-dashed flex flex-col items-center gap-4 text-center ${darkMode ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
                                <Upload className="text-blue-500/30" size={40} />
                                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">Pilih foto dari galeri dengan <br /> menekan ikon kamera di atas</p>
                             </div>
                          </div>
                          <div className="space-y-8">
                             <div className={`p-8 rounded-3xl space-y-6 border ${darkMode ? 'bg-blue-600/5 border-blue-600/10' : 'bg-blue-50 border-blue-100'}`}>
                                <p className="text-[11px] font-black text-blue-600 uppercase tracking-[0.3em] flex items-center gap-3">
                                   <Lock size={18} /> KEAMANAN
                                </p>
                                <input type="password" placeholder="PASSWORD LAMA" className={`w-full px-6 py-4 rounded-2xl outline-none transition-all font-bold text-[11px] uppercase tracking-widest ${darkMode ? 'bg-black/40 text-white' : 'bg-white text-slate-900'}`} value={formData.currentPassword} onChange={(e) => setFormData({...formData, currentPassword: e.target.value})} />
                                <input type="password" placeholder="PASSWORD BARU" className={`w-full px-6 py-4 rounded-2xl outline-none transition-all font-bold text-[11px] uppercase tracking-widest ${darkMode ? 'bg-black/40 text-white' : 'bg-white text-slate-900'}`} value={formData.newPassword} onChange={(e) => setFormData({...formData, newPassword: e.target.value})} />
                             </div>
                             <div className="flex gap-4">
                                <button type="button" onClick={() => setEditing(false)} className={`flex-1 py-5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${darkMode ? 'bg-white/5 text-white/40' : 'bg-slate-100 text-slate-500'}`}>BATAL</button>
                                <button disabled={loading} className="flex-1 py-5 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-600/30 active:scale-95 transition-all">
                                   {loading ? 'MEMPROSES...' : 'SIMPAN'}
                                </button>
                             </div>
                          </div>
                       </form>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Recent Activity */}
              <motion.div variants={itemVariants} className={`rounded-[3rem] border shadow-2xl overflow-hidden transition-colors duration-500 ${darkMode ? 'bg-slate-900 border-white/5 shadow-none' : 'bg-white border-slate-100 shadow-slate-200/50'}`}>
                 <div className={`p-10 border-b flex items-center justify-between ${darkMode ? 'border-white/5' : 'border-slate-50'}`}>
                    <div>
                       <h3 className={`text-2xl font-black uppercase italic tracking-tighter ${darkMode ? 'text-white' : 'text-slate-900'}`}>POSTINGAN</h3>
                       <div className="w-12 h-1 bg-yellow-400 rounded-full mt-1"></div>
                    </div>
                 </div>
                  <div className={`p-4 md:p-10`}>
                    {reports.length === 0 ? (
                       <div className="p-32 text-center text-slate-400 font-black uppercase tracking-[0.4em] text-[10px]">Belum Ada Data</div>
                    ) : (
                       <motion.div 
                         variants={containerVariants}
                         className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6"
                       >
                        {reports.map((r) => {
                          const getStatusColor = (status) => {
                            switch(status?.toLowerCase()) {
                              case 'selesai': return 'bg-emerald-500';
                              case 'ditolak': return 'bg-rose-500';
                              case 'proses': return 'bg-blue-500';
                              default: return 'bg-yellow-500';
                            }
                          };

                          return (
                            <motion.div key={r.id} variants={itemVariants}>
                              <Link href={`/dashboard/laporan/${r.id}`} className="relative block aspect-square overflow-hidden group cursor-pointer rounded-2xl md:rounded-[2rem] border border-white/5 bg-slate-100 dark:bg-white/5 transition-all hover:shadow-2xl hover:shadow-blue-600/20">
                                 {/* Status Badge */}
                                 <div className="absolute top-3 left-3 z-20">
                                    <div className={`${getStatusColor(r.status)} text-white text-[8px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg shadow-lg`}>
                                       {r.status || 'PENDING'}
                                    </div>
                                 </div>

                                 {/* Image with Fallback */}
                                 <div className="w-full h-full relative">
                                    {r.images && r.images.length > 0 ? (
                                       <img 
                                         src={getFullUrl(r.images[0])} 
                                         className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                         onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = ''; // Clear source
                                            e.target.style.display = 'none'; // Hide image
                                            e.target.nextSibling.classList.remove('hidden'); // Show fallback
                                            e.target.nextSibling.classList.add('flex');
                                         }}
                                       />
                                    ) : null}
                                    
                                    {/* Fallback / Placeholder UI */}
                                    <div className={`${r.images && r.images.length > 0 ? 'hidden' : 'flex'} w-full h-full flex-col items-center justify-center p-4 text-center bg-gradient-to-br ${darkMode ? 'from-slate-800 to-slate-900 text-slate-500' : 'from-slate-50 to-slate-100 text-slate-400'}`}>
                                       <FileText size={32} className="mb-3 opacity-20" />
                                       <span className="text-[9px] font-black uppercase tracking-widest leading-tight line-clamp-2">{r.title}</span>
                                    </div>
                                 </div>
                                 
                                 {/* Hover Overlay */}
                                 <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-end p-5 text-white z-10">
                                    <div className="flex items-center gap-4 font-black text-xs">
                                       <div className="flex items-center gap-1.5">
                                          <ThumbsUp size={14} /> {r.likes_count || 0}
                                       </div>
                                       <div className="flex items-center gap-1.5">
                                          <MessageCircle size={14} /> {r.comments_count || 0}
                                       </div>
                                    </div>
                                    <p className="text-[10px] font-bold uppercase tracking-widest mt-2 truncate text-white/70">{r.title}</p>
                                 </div>
                              </Link>
                            </motion.div>
                          );
                        })}
                       </motion.div>
                    )}
                  </div>
              </motion.div>
            </div>

           {/* Sidebar Info */}
           <motion.div variants={itemVariants} className="space-y-12">
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className={`rounded-[3rem] p-10 border shadow-2xl relative overflow-hidden transition-colors duration-500 ${darkMode ? 'bg-slate-900 border-white/5' : 'bg-slate-900 border-slate-800'}`}
              >
                 <div className="relative z-10 space-y-6">
                    <motion.div 
                      animate={{ rotate: [0, 5, -5, 0] }}
                      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                      className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-xl shadow-blue-600/30"
                    >
                       <Shield size={32} className="text-white" />
                    </motion.div>
                    <h3 className="text-2xl font-black italic tracking-tighter uppercase text-white">Privasi <br /> Akun</h3>
                    <p className="text-white/40 font-medium text-sm leading-relaxed">Data Anda dienkripsi secara militer dan tidak akan disebarluaskan tanpa izin.</p>
                 </div>
                 <div className="absolute -bottom-20 -right-20 w-60 h-60 bg-blue-600/5 rounded-full blur-[80px]"></div>
              </motion.div>
           </motion.div>
        </div>
      </motion.div>
    </DashboardLayout>
  );
}
