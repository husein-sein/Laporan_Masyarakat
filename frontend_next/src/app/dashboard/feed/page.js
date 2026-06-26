'use client';
import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import DashboardLayout from '@/components/DashboardLayout';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Heart, MessageCircle, MapPin, User, ShieldCheck, 
  Loader2, AlertCircle, X, Calendar, Share2, Send, FileText,
  ChevronLeft, ChevronRight, Maximize2, ExternalLink, LayoutDashboard
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function LaporanExplore() {
  const [laporan, setLaporan] = useState([]);
  const [loading, setLoading] = useState(true);
  const { darkMode } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const [selectedReport, setSelectedReport] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [sendingComment, setSendingComment] = useState(false);
  const [likedIds, setLikedIds] = useState(new Set());
  const [currentImg, setCurrentImg] = useState(0);

  useEffect(() => { fetchFeed(); }, []);

  useEffect(() => {
    if (selectedReport) fetchComments(selectedReport.id);
  }, [selectedReport]);

  const fetchFeed = async () => {
    try {
      const res = await api.get('/laporan');
      setLaporan(res.data.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const fetchComments = async (id) => {
    try {
      const res = await api.get(`/comments/${id}`);
      setComments(res.data.data || []);
    } catch (err) { console.error(err); }
  };

  const handleLike = async (id, e) => {
    if (e) e.stopPropagation();
    try {
      await api.post(`/laporan/${id}/like`);
      const isLiked = likedIds.has(id);
      const newSet = new Set(likedIds);
      if (isLiked) newSet.delete(id); else newSet.add(id);
      setLikedIds(newSet);
      setLaporan(prev => prev.map(l => l.id === id 
        ? { ...l, likes_count: isLiked ? l.likes_count - 1 : l.likes_count + 1 } 
        : l
      ));
      if (selectedReport?.id === id) {
        setSelectedReport(prev => ({ ...prev, 
          likes_count: isLiked ? prev.likes_count - 1 : prev.likes_count + 1 
        }));
      }
    } catch (err) {}
  };

  const handleComment = async () => {
    if (!commentText.trim()) return;
    setSendingComment(true);
    try {
      await api.post('/comments', { laporan_id: selectedReport.id, comment: commentText });
      setCommentText('');
      fetchComments(selectedReport.id);
    } catch (err) { alert('Gagal mengirim komentar'); }
    finally { setSendingComment(false); }
  };

  const getFullUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http') || path.startsWith('blob:') || path.startsWith('data:')) return path;
    return `http://localhost:5000${path.startsWith('/') ? path : '/' + path}`;
  };

  const openModal = (item) => {
    setSelectedReport(item);
    setComments([]);
    setCommentText('');
    setCurrentImg(0);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="h-[80vh] flex flex-col items-center justify-center gap-6">
           <div className="w-16 h-16 border-4 border-slate-200 dark:border-white/5 border-t-blue-600 rounded-full animate-spin"></div>
           <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">Menyusun Galeri Explore...</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-12 pb-20">
        <header className="flex flex-col md:flex-row md:items-center justify-between px-2 md:px-4 gap-6">
           <div>
              <h1 className={`text-3xl md:text-5xl font-black italic tracking-tighter uppercase ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                Explore <span className="text-blue-600">Laporan</span>
              </h1>
              <p className="text-slate-500 font-bold uppercase tracking-widest text-[8px] md:text-[10px] mt-1 md:mt-2">Temukan aspirasi terbaru dari masyarakat</p>
           </div>
           <div className="flex flex-wrap items-center gap-3 md:gap-4">
              {user?.role !== 'user' && (
                <Link 
                  href={user.role === 'superadmin' ? '/dashboard/superadmin' : '/dashboard/admin'}
                  className="flex-1 md:flex-none text-center bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 md:px-8 py-3 md:py-4 rounded-xl md:rounded-2xl font-black text-[10px] md:text-xs uppercase tracking-widest shadow-xl transition-all active:scale-95 flex items-center justify-center gap-3"
                >
                  <LayoutDashboard size={16} /> PANEL {user.role}
                </Link>
              )}
              <div className={`flex items-center gap-3 md:gap-4 px-4 md:px-6 py-3 md:py-4 rounded-xl md:rounded-3xl border shadow-xl ${darkMode ? 'bg-slate-900 border-white/5 shadow-black/40' : 'bg-white border-slate-100 shadow-slate-200/50'}`}>
                 <div className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse shadow-[0_0_10px_rgba(37,99,235,0.5)]"></div>
                 <span className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">Live Updates</span>
              </div>
           </div>
        </header>

        {/* Instagram Style Explore Grid */}
        <div className="grid grid-cols-3 gap-1 md:gap-4 auto-rows-[120px] sm:auto-rows-[200px] md:auto-rows-[300px]">
          {laporan.map((item, idx) => {
            const isFeatured = (idx % 10 === 0) || (idx % 10 === 6);
            const isLiked = likedIds.has(item.id);
            return (
              <motion.div 
                key={item.id}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                onClick={() => openModal(item)}
                className={`relative group cursor-pointer overflow-hidden rounded-lg md:rounded-[2rem] transition-all duration-500 hover:z-10 hover:scale-[1.02] ${darkMode ? 'bg-slate-900' : 'bg-slate-50'} ${isFeatured ? 'row-span-2' : ''}`}
              >
                {item.images?.[0] ? (
                  <img src={getFullUrl(item.images[0])} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
                ) : (
                  <div className={`w-full h-full flex flex-col items-center justify-center ${darkMode ? 'bg-white/5 text-white/10' : 'bg-slate-100 text-slate-200'}`}>
                    <FileText size={isFeatured ? 48 : 24} className="md:w-16 md:h-16" />
                  </div>
                )}
                
                {/* Hover overlay - Hidden on touch devices unless active? Actually desktop only is better for IG style hover */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col items-center justify-center text-white gap-2 md:gap-3 backdrop-blur-[2px]">
                  <div className="flex items-center gap-4 md:gap-8 translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                    <div className="flex items-center gap-1.5 md:gap-2">
                      <Heart size={20} fill={isLiked ? '#ef4444' : 'none'} className={isLiked ? 'text-rose-500 md:w-6 md:h-6' : 'md:w-6 md:h-6'} />
                      <span className="font-black text-sm md:text-lg">{item.likes_count}</span>
                    </div>
                    <div className="flex items-center gap-1.5 md:gap-2">
                      <MessageCircle size={20} fill="white" className="md:w-6 md:h-6" />
                      <span className="font-black text-sm md:text-lg">{item.comments_count || 0}</span>
                    </div>
                  </div>
                  <p className="hidden md:block text-[9px] font-black uppercase tracking-[0.2em] px-4 text-center line-clamp-1 opacity-0 group-hover:opacity-100 transition-opacity delay-100">{item.title}</p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {laporan.length === 0 && (
          <div className="py-20 md:py-40 text-center space-y-6">
             <div className={`w-16 h-16 md:w-24 md:h-24 rounded-full border-4 border-dashed mx-auto flex items-center justify-center ${darkMode ? 'border-white/10 text-white/10' : 'border-slate-200 text-slate-200'}`}>
                <AlertCircle size={32} className="md:w-12 md:h-12" />
             </div>
             <p className="text-slate-400 font-black uppercase tracking-[0.3em] text-[10px] md:text-xs italic">Belum ada konten laporan</p>
          </div>
        )}
      </div>

      {/* IG-Style Detail Modal */}
      <AnimatePresence>
        {selectedReport && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-0 md:p-8">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedReport(null)}
              className="absolute inset-0 bg-black/95 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className={`relative w-full max-w-7xl h-full md:h-[90vh] flex flex-col md:flex-row overflow-hidden md:rounded-[2.5rem] lg:rounded-[3rem] shadow-[0_0_50px_rgba(0,0,0,0.5)] ${darkMode ? 'bg-slate-900' : 'bg-white'}`}
            >
              {/* Left: Image Container with Slider */}
              <div className="w-full md:w-[62%] h-[45vh] md:h-full bg-black relative flex items-center justify-center shrink-0">
                <AnimatePresence mode="wait">
                  {selectedReport.images?.[currentImg] ? (
                    <motion.img 
                      key={currentImg}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      src={getFullUrl(selectedReport.images[currentImg])} 
                      className="w-full h-full object-contain" 
                    />
                  ) : (
                    <div className="text-white/10 flex flex-col items-center gap-6">
                      <FileText className="w-20 h-20 md:w-[100px] md:h-[100px]" strokeWidth={1} />
                      <p className="text-[10px] font-black tracking-[0.5em] uppercase">No Documentation</p>
                    </div>
                  )}
                </AnimatePresence>

                {/* Slider Navigation */}
                {selectedReport.images && selectedReport.images.length > 1 && (
                  <div className="absolute inset-x-0 bottom-6 md:bottom-10 px-6 md:px-10 flex justify-between items-center z-20">
                     <div className="flex gap-1.5 md:gap-2 bg-black/30 backdrop-blur-md px-3 md:px-4 py-1.5 md:py-2 rounded-full border border-white/10">
                        {selectedReport.images.map((_, i) => (
                           <div key={i} onClick={() => setCurrentImg(i)} className={`w-1.5 h-1.5 md:w-2 md:h-2 rounded-full cursor-pointer transition-all ${i === currentImg ? 'bg-white w-4 md:w-6' : 'bg-white/30 hover:bg-white/50'}`} />
                        ))}
                     </div>
                     <div className="flex gap-2 md:gap-3">
                        <button onClick={() => setCurrentImg(prev => (prev - 1 + selectedReport.images.length) % selectedReport.images.length)} className="w-10 h-10 md:w-12 md:h-12 bg-white/10 backdrop-blur-md text-white rounded-xl md:rounded-2xl flex items-center justify-center hover:bg-white/20 transition-all border border-white/10">
                           <ChevronLeft size={20} className="md:w-6 md:h-6" />
                        </button>
                        <button onClick={() => setCurrentImg(prev => (prev + 1) % selectedReport.images.length)} className="w-10 h-10 md:w-12 md:h-12 bg-white/10 backdrop-blur-md text-white rounded-xl md:rounded-2xl flex items-center justify-center hover:bg-white/20 transition-all border border-white/10">
                           <ChevronRight size={20} className="md:w-6 md:h-6" />
                        </button>
                     </div>
                  </div>
                )}
              </div>

              {/* Right: Interaction Section */}
              <div className={`flex-1 flex flex-col min-w-0 border-l overflow-hidden ${darkMode ? 'border-white/5' : 'border-slate-100'}`}>
                {/* Header */}
                <div className={`p-4 md:p-6 border-b flex items-center justify-between shrink-0 ${darkMode ? 'border-white/5' : 'border-slate-100'}`}>
                   <div className="flex items-center gap-3 md:gap-4">
                      <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl overflow-hidden bg-blue-600/10 border-2 border-blue-600/20 flex items-center justify-center group-hover:border-blue-600 transition-all shrink-0">
                        {selectedReport.user_photo ? (
                          <img src={getFullUrl(selectedReport.user_photo)} className="w-full h-full object-cover" />
                        ) : (
                          <User size={20} className="text-blue-600 md:w-6 md:h-6" />
                        )}
                      </div>
                      <div className="min-w-0">
                         <h3 className={`text-xs md:text-sm font-black uppercase tracking-tight flex items-center gap-1.5 md:gap-2 truncate ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                            {selectedReport.user_name} <ShieldCheck size={14} className="text-blue-500 shrink-0" />
                         </h3>
                         <div className="flex items-center gap-1.5 text-[8px] md:text-[10px] text-blue-500 font-bold uppercase tracking-widest truncate">
                            <MapPin size={10} className="shrink-0" /> {selectedReport.location || 'Location Hidden'}
                         </div>
                      </div>
                   </div>
                   <button onClick={() => setSelectedReport(null)} className={`w-9 h-9 md:w-10 md:h-10 rounded-lg md:rounded-xl flex items-center justify-center transition-all ${darkMode ? 'bg-white/5 text-slate-400 hover:text-white' : 'bg-slate-100 text-slate-500 hover:text-slate-900'}`}>
                      <X size={20} className="md:w-6 md:h-6" />
                   </button>
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-8 space-y-6 md:space-y-8 min-h-0">
                   <div className="space-y-3 md:space-y-4">
                      <div className="flex items-center flex-wrap gap-2 md:gap-3">
                         <span className={`px-2 py-1 md:px-3 md:py-1.5 rounded-lg text-[8px] md:text-[9px] font-black uppercase tracking-[0.2em] ${darkMode ? 'bg-blue-600/10 text-blue-400 border border-blue-600/20' : 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'}`}>
                            {selectedReport.category_name}
                         </span>
                         <span className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                            <Calendar size={12} className="text-blue-500 md:w-3.5 md:h-3.5" /> {new Date(selectedReport.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                         </span>
                      </div>
                      <h2 className={`text-xl md:text-2xl font-black italic uppercase tracking-tighter leading-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                         {selectedReport.title}
                      </h2>
                      <p className={`text-xs md:text-sm leading-relaxed font-medium ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                         {selectedReport.description}
                      </p>
                      <button onClick={() => router.push(`/dashboard/laporan/${selectedReport.id}`)} className={`flex items-center gap-2 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] transition-all ${darkMode ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'}`}>
                         <ExternalLink className="w-3 h-3 md:w-3.5 md:h-3.5" /> LIHAT DETAIL SELENGKAPNYA
                      </button>
                   </div>

                   {/* Comments Section */}
                   <div className="space-y-5 md:space-y-6">
                      <h4 className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] flex items-center gap-2">
                         <MessageCircle className="w-3.5 h-3.5 md:w-4 md:h-4" /> Diskusi Masyarakat ({comments.length})
                      </h4>
                      <div className="space-y-4 md:space-y-6">
                         {comments.map((c) => (
                           <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} key={c.id} className="flex items-start gap-3 md:gap-4">
                              <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl overflow-hidden bg-white/5 border border-white/5 flex items-center justify-center shrink-0">
                                {c.user_photo ? (
                                  <img src={getFullUrl(c.user_photo)} className="w-full h-full object-cover" />
                                ) : (
                                  <span className="font-black text-blue-500 text-xs md:text-sm">{c.user_name?.[0]}</span>
                                )}
                              </div>
                              <div className={`flex-1 p-3 md:p-4 rounded-xl md:rounded-2xl rounded-tl-none ${darkMode ? 'bg-white/5 border border-white/5' : 'bg-slate-50 border border-slate-100'}`}>
                                 <p className={`text-[9px] md:text-[10px] font-black uppercase tracking-widest mb-1 ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>
                                    {c.user_name}
                                 </p>
                                 <p className={`text-[11px] md:text-xs leading-relaxed font-medium ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                                    {c.comment}
                                 </p>
                              </div>
                           </motion.div>
                         ))}
                         {comments.length === 0 && (
                            <div className="p-8 md:p-10 border-2 border-dashed border-white/5 rounded-2xl md:rounded-[2rem] text-center">
                               <p className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest">Belum ada diskusi</p>
                            </div>
                         )}
                      </div>
                   </div>
                </div>

                {/* Footer Interaction Bar */}
                <div className={`p-4 md:p-6 border-t space-y-4 md:space-y-6 shrink-0 ${darkMode ? 'border-white/5 bg-black/20' : 'border-slate-100 bg-slate-50/50'}`}>
                   <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 md:gap-6">
                         <button onClick={(e) => handleLike(selectedReport.id, e)} className="group transition-all">
                            <Heart fill={likedIds.has(selectedReport.id) ? '#ef4444' : 'none'} className={`w-6 h-6 md:w-[30px] md:h-[30px] transition-all group-hover:scale-110 ${likedIds.has(selectedReport.id) ? 'text-rose-500 shadow-rose-500/50' : darkMode ? 'text-white' : 'text-slate-900'}`} />
                         </button>
                         <button className="group transition-all">
                            <MessageCircle className={`w-6 h-6 md:w-[30px] md:h-[30px] group-hover:scale-110 transition-all ${darkMode ? 'text-white' : 'text-slate-900'}`} />
                         </button>
                         <button className="group transition-all">
                            <Share2 className={`w-6 h-6 md:w-[30px] md:h-[30px] group-hover:scale-110 transition-all ${darkMode ? 'text-white' : 'text-slate-900'}`} />
                         </button>
                      </div>
                      <p className={`text-base md:text-lg font-black italic tracking-tighter ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                         {selectedReport.likes_count} SUKA
                      </p>
                   </div>

                   <div className={`flex items-center gap-3 md:gap-4 p-1.5 md:p-2 pl-4 md:pl-6 rounded-xl md:rounded-2xl border-2 transition-all group-focus-within:border-blue-600 ${darkMode ? 'bg-black/40 border-white/5' : 'bg-white border-slate-100'}`}>
                      <input 
                        type="text" 
                        value={commentText} 
                        onChange={e => setCommentText(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleComment()}
                        placeholder="Tulis aspirasi..." 
                        className="flex-1 bg-transparent outline-none text-xs md:text-sm font-bold placeholder:text-slate-600 min-w-0" 
                      />
                      <button 
                        onClick={handleComment}
                        disabled={!commentText.trim() || sendingComment}
                        className={`w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-lg md:rounded-xl transition-all shrink-0 ${commentText.trim() ? 'bg-blue-600 text-white shadow-lg' : 'bg-white/5 text-slate-700'}`}
                      >
                         {sendingComment ? <Loader2 className="animate-spin w-[18px] h-[18px] md:w-5 md:h-5" /> : <Send className="w-[18px] h-[18px] md:w-5 md:h-5" />}
                      </button>
                   </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}
