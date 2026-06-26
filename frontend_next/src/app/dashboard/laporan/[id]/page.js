'use client';
import { useState, useEffect, use } from 'react';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import DashboardLayout from '@/components/DashboardLayout';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft, 
  MapPin, 
  Clock, 
  User, 
  ThumbsUp, 
  MessageCircle,
  Share2,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Edit,
  Send,
  Loader2
} from 'lucide-react';
import Link from 'next/link';
import dynamic from 'next/dynamic';

const MapView = dynamic(() => import('@/components/MapView'), { 
  ssr: false,
  loading: () => <div className="h-[300px] bg-slate-50 animate-pulse rounded-[2rem] flex items-center justify-center text-slate-300 font-bold uppercase tracking-widest text-xs">Memuat Peta...</div>
});

export default function LaporanDetail({ params: paramsPromise }) {
  const params = use(paramsPromise);
  const { id } = params;
  const { user } = useAuth();
  const { darkMode } = useTheme();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusLoading, setStatusLoading] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);

  useEffect(() => {
    fetchDetail();
    fetchComments();
  }, [id]);

  const fetchComments = async () => {
    try {
      const res = await api.get(`/comments/${id}`);
      setComments(res.data.data || []);
    } catch (err) {}
  };

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setCommentLoading(true);
    try {
      await api.post('/comments', { laporan_id: id, comment: commentText });
      setCommentText('');
      fetchComments();
    } catch (err) {
      alert("Gagal mengirim komentar");
    } finally {
      setCommentLoading(false);
    }
  };

  const fetchDetail = async () => {
    try {
      const res = await api.get(`/laporan/${id}`);
      setData(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (status) => {
    setStatusLoading(true);
    try {
      await api.put(`/laporan/${id}/status`, { status });
      fetchDetail();
      alert(`Status diperbarui ke ${status}`);
    } catch (err) {
      alert("Gagal memperbarui status");
    } finally {
      setStatusLoading(false);
    }
  };

  const handleLike = async () => {
    try {
      await api.post(`/laporan/${id}/like`);
      fetchDetail();
    } catch (err) {}
  };

  if (loading) return <DashboardLayout><div className="p-20 text-center font-black text-slate-300">Memuat Detail...</div></DashboardLayout>;
  if (!data) return <DashboardLayout><div className="p-20 text-center text-rose-500 font-bold">Laporan tidak ditemukan.</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-8 pb-20">
        <Link href="/dashboard/profile" className={`inline-flex items-center gap-2 font-bold transition-colors mb-4 ${darkMode ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-blue-600'}`}>
          <ChevronLeft size={20} /> Kembali
        </Link>

        <div className="grid lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            {/* Main Info */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`rounded-[3rem] border shadow-2xl overflow-hidden transition-colors duration-500 ${darkMode ? 'bg-slate-900 border-white/5 shadow-black/40' : 'bg-white border-slate-100 shadow-2xl'}`}
            >
              {/* Image Gallery */}
              {data.images && data.images.length > 0 && (
                <div className={`grid grid-cols-1 md:grid-cols-2 gap-2 p-3 ${darkMode ? 'bg-black/20' : 'bg-slate-50/50'}`}>
                  {data.images.map((img, i) => (
                    <div key={i} className={`relative rounded-3xl overflow-hidden border-4 ${darkMode ? 'border-slate-800' : 'border-white'} ${i === 0 && data.images.length % 2 !== 0 ? 'md:col-span-2 aspect-video' : 'aspect-square'}`}>
                      <img src={`http://localhost:5000/${img}`} className="w-full h-full object-cover" alt="bukti" />
                    </div>
                  ))}
                </div>
              )}

              <div className="p-10 space-y-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                      data.status === 'selesai' ? 'bg-emerald-500 text-white' :
                      data.status === 'ditolak' ? 'bg-rose-500 text-white' : 
                      data.status === 'diproses' ? 'bg-indigo-500 text-white' : 'bg-amber-500 text-white'
                    }`}>
                      {data.status}
                    </span>
                    <span className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${darkMode ? 'bg-white/5 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>{data.category_name}</span>
                    <span className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                      data.priority === 'high' ? 'bg-rose-500/10 text-rose-500' :
                      data.priority === 'medium' ? 'bg-amber-500/10 text-amber-500' : 'bg-blue-500/10 text-blue-500'
                    }`}>
                      Priority: {data.priority}
                    </span>
                  </div>

                  {/* Edit Button for Owner */}
                  {user?.id === data.user_id && (
                    <Link href={`/dashboard/laporan/edit/${id}`} className={`flex items-center gap-2 px-6 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${darkMode ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white'}`}>
                       <Edit size={14} /> Edit Laporan
                    </Link>
                  )}
                </div>

                <div className="space-y-4">
                  <h1 className={`text-4xl font-black leading-tight uppercase italic tracking-tighter ${darkMode ? 'text-white' : 'text-slate-900'}`}>{data.title}</h1>
                  <div className="flex flex-wrap gap-6 text-[11px] text-slate-400 font-bold uppercase tracking-widest">
                    <div className="flex items-center gap-2"><User size={16} className="text-blue-500" /> {data.user_name}</div>
                    <div className="flex items-center gap-2"><Clock size={16} className="text-blue-500" /> {new Date(data.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })} pukul {new Date(data.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</div>
                    {data.location && <div className="flex items-center gap-2"><MapPin size={16} className="text-blue-500" /> {data.location}</div>}
                  </div>
                </div>

                <p className={`text-lg leading-relaxed font-medium ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                  {data.description}
                </p>

                {data.latitude && data.longitude && (
                  <div className="space-y-4">
                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                        <MapPin size={14} className="text-blue-600" /> Lokasi Kejadian di Peta
                     </p>
                     <div className={`rounded-[2.5rem] overflow-hidden border-4 ${darkMode ? 'border-white/5' : 'border-slate-50'}`}>
                        <MapView lat={data.latitude} lng={data.longitude} title={data.title} />
                     </div>
                  </div>
                )}

                <div className={`flex items-center gap-6 pt-8 border-t ${darkMode ? 'border-white/5' : 'border-slate-50'}`}>
                   <button 
                    onClick={handleLike}
                    className={`flex items-center gap-2 px-6 py-3 rounded-2xl transition-all font-black text-sm ${darkMode ? 'bg-white/5 text-white hover:bg-blue-600' : 'bg-slate-50 text-slate-900 hover:bg-blue-50 hover:text-blue-600'}`}
                   >
                     <ThumbsUp size={18} /> {data.likes_count} Suka
                   </button>
                   <button className={`flex items-center gap-2 px-6 py-3 rounded-2xl transition-all font-black text-sm ${darkMode ? 'bg-white/5 text-white' : 'bg-slate-50 text-slate-900'}`}>
                     <MessageCircle size={18} /> {comments.length} Komentar
                   </button>
                   <button className={`flex items-center gap-2 px-6 py-3 rounded-2xl transition-all font-black text-sm ${darkMode ? 'bg-white/5 text-white' : 'bg-slate-50 text-slate-900'}`}>
                     <Share2 size={18} /> Bagikan
                   </button>
                </div>
              </div>
            </motion.div>

            {/* Comments Section */}
            <div className={`rounded-[3rem] border shadow-xl p-10 space-y-10 transition-colors duration-500 ${darkMode ? 'bg-slate-900 border-white/5' : 'bg-white border-slate-100'}`}>
               <div className="flex items-center justify-between">
                  <h3 className={`text-2xl font-black uppercase italic tracking-tighter ${darkMode ? 'text-white' : 'text-slate-900'}`}>Diskusi Laporan</h3>
                  <span className="bg-blue-600 text-white px-4 py-1 rounded-full text-[10px] font-black">{comments.length}</span>
               </div>

               {/* Comment Input */}
               <div className={`p-8 rounded-[2rem] ${darkMode ? 'bg-white/5' : 'bg-slate-50'}`}>
                  <div className="flex gap-6">
                    <div className="w-12 h-12 bg-blue-600 rounded-2xl shrink-0 flex items-center justify-center font-black text-white shadow-lg shadow-blue-600/20">
                       {user?.name?.[0]}
                    </div>
                    <form onSubmit={handlePostComment} className="flex-1 space-y-4">
                       <textarea 
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        className={`w-full border-none rounded-2xl p-5 text-sm font-medium focus:ring-2 focus:ring-blue-500 transition-all min-h-[120px] ${darkMode ? 'bg-black/40 text-white placeholder:text-slate-600' : 'bg-white text-slate-900 placeholder:text-slate-400'}`}
                        placeholder="Tulis tanggapan atau solusi anda..."
                       />
                       <div className="flex justify-end">
                         <button 
                          type="submit" 
                          disabled={commentLoading || !commentText.trim()}
                          className="bg-blue-600 hover:bg-blue-700 text-white py-4 px-10 rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl shadow-blue-600/30 flex items-center gap-3 transition-all active:scale-95 disabled:opacity-50"
                         >
                           {commentLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />} KIRIM TANGGAPAN
                         </button>
                       </div>
                    </form>
                  </div>
               </div>

               {/* Comments List */}
               <div className="space-y-8">
                  {comments.map((c, idx) => (
                    <motion.div 
                      key={c.id} 
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="flex gap-6 group"
                    >
                       <div className={`w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center font-black text-xs border-2 transition-transform group-hover:scale-110 ${darkMode ? 'bg-slate-800 border-white/5 text-blue-400' : 'bg-white border-slate-100 text-blue-600'}`}>
                          {c.user_name?.[0]}
                       </div>
                       <div className="flex-1 space-y-2">
                          <div className="flex items-center justify-between">
                             <h4 className={`text-sm font-black uppercase tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>{c.user_name}</h4>
                             <span className="text-[10px] text-slate-500 font-bold">{new Date(c.created_at).toLocaleDateString()}</span>
                          </div>
                          <div className={`p-6 rounded-2xl rounded-tl-none ${darkMode ? 'bg-white/5 text-slate-300' : 'bg-slate-50 text-slate-600'}`}>
                             <p className="text-sm leading-relaxed font-medium">{c.comment}</p>
                          </div>
                       </div>
                    </motion.div>
                  ))}

                  {comments.length === 0 && (
                    <div className="py-20 text-center space-y-4">
                       <MessageCircle size={48} className="mx-auto text-slate-200" />
                       <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">Belum ada diskusi</p>
                    </div>
                  )}
               </div>
            </div>
          </div>

          {/* Sidebar Actions */}
          <div className="space-y-8">
            {user?.role !== 'user' && (
              <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden">
                <div className="relative z-10">
                  <h4 className="text-xl font-black mb-8 flex items-center gap-3 italic uppercase tracking-tighter">
                    <CheckCircle className="text-blue-500" /> Moderasi Laporan
                  </h4>
                  <div className="space-y-4">
                    {['diproses', 'selesai', 'ditolak'].map((s) => (
                      <button
                        key={s}
                        disabled={statusLoading || data.status === s}
                        onClick={() => handleUpdateStatus(s)}
                        className={`w-full py-5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-between px-8 group ${
                          data.status === s ? 'bg-slate-800 text-slate-500' : 'bg-white/10 hover:bg-white/20'
                        }`}
                      >
                        {s} {statusLoading && data.status === s ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="absolute -bottom-20 -right-20 w-60 h-60 bg-blue-600/10 rounded-full blur-[80px]"></div>
              </div>
            )}

            <div className="bg-blue-600 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden group">
               <div className="relative z-10">
                 <AlertCircle className="mb-6 opacity-50 group-hover:scale-110 transition-transform" size={40} />
                 <h4 className="text-xl font-black mb-4 uppercase italic tracking-tighter">Informasi Penting</h4>
                 <p className="text-blue-100 text-sm leading-relaxed font-medium">
                   Pastikan setiap tindakan moderasi dilakukan berdasarkan bukti yang valid dan objektif. Setiap perubahan status akan mengirimkan notifikasi ke pelapor.
                 </p>
               </div>
               <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                  <CheckCircle size={100} />
               </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
