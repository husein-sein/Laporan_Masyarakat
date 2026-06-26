'use client';
import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/context/ThemeContext';
import DashboardLayout from '@/components/DashboardLayout';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, 
  Image as ImageIcon, 
  MapPin, 
  AlertTriangle,
  ChevronLeft,
  ChevronDown,
  X,
  PlusCircle
} from 'lucide-react';
import Link from 'next/link';
import dynamic from 'next/dynamic';

const MapPicker = dynamic(() => import('@/components/MapPicker'), { 
  ssr: false,
  loading: () => <div className="h-[300px] bg-slate-100 animate-pulse rounded-2xl flex items-center justify-center text-slate-400 font-bold uppercase tracking-widest text-xs">Memuat Peta...</div>
});

export default function BuatLaporan() {
  const router = useRouter();
  const { darkMode } = useTheme();
  const [categories, setCategories] = useState([]);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category_id: '',
    priority: 'low',
    location: '',
    latitude: -6.200000,
    longitude: 106.816666
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories');
      const sorted = (res.data.data || []).sort((a, b) => a.id - b.id);
      setCategories(sorted);
    } catch (err) {
      console.error("Gagal mengambil kategori", err);
    }
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + images.length > 5) {
      alert("Maksimal 5 gambar");
      return;
    }
    
    setImages([...images, ...files]);
    
    const newPreviews = files.map(file => URL.createObjectURL(file));
    setPreviews([...previews, ...newPreviews]);
  };

  const removeImage = (index) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    setImages(newImages);

    const newPreviews = [...previews];
    newPreviews.splice(index, 1);
    setPreviews(newPreviews);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('description', formData.description);
      data.append('category_id', formData.category_id);
      data.append('priority', formData.priority);
      data.append('location', formData.location);
      data.append('latitude', formData.latitude);
      data.append('longitude', formData.longitude);
      
      images.forEach(image => {
        data.append('images', image);
      });

      await api.post('/laporan', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      alert("Laporan berhasil dikirim!");
      router.push('/dashboard');
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Gagal mengirim laporan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-slate-500 font-bold hover:text-blue-600 transition-colors mb-8 group">
          <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> Kembali ke Dashboard
        </Link>

        <header className="mb-6 md:mb-10">
          <h1 className={`text-3xl md:text-4xl font-black tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>Sampaikan <span className="text-blue-600">Aspirasi</span> Anda</h1>
          <p className={`mt-2 text-sm md:text-base font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Lengkapi formulir di bawah ini dengan data yang akurat untuk mempercepat proses penanganan.</p>
        </header>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-[1.5rem] md:rounded-[2.5rem] border shadow-2xl p-6 md:p-10 transition-colors ${darkMode ? 'bg-slate-900 border-white/5 shadow-black/20' : 'bg-white border-slate-100 shadow-slate-200/50'}`}
        >
          <form onSubmit={handleSubmit} className="space-y-6 md:space-y-8">
            <div className="grid md:grid-cols-2 gap-6 md:gap-8">
              <div className="space-y-2">
                <label className={`text-[10px] md:text-sm font-black uppercase tracking-widest ${darkMode ? 'text-slate-300' : 'text-slate-900'}`}>Judul Laporan</label>
                <input 
                  type="text"
                  required
                  placeholder="Contoh: Jalan Rusak di Jl. Merdeka"
                  className={`w-full px-5 py-3.5 md:px-6 md:py-4 rounded-xl md:rounded-2xl border-none focus:ring-2 focus:ring-blue-500 transition-all font-medium ${darkMode ? 'bg-white/5 text-white placeholder:text-slate-600' : 'bg-slate-50 text-slate-900'}`}
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                />
              </div>

              <div className="space-y-2 relative">
                <label className={`text-[10px] md:text-sm font-black uppercase tracking-widest ${darkMode ? 'text-slate-300' : 'text-slate-900'}`}>Kategori</label>
                <div className="relative">
                  <button 
                    type="button"
                    onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
                    className={`w-full px-5 py-3.5 md:px-6 md:py-4 rounded-xl md:rounded-2xl border-none focus:ring-2 focus:ring-blue-500 transition-all font-bold text-left flex items-center justify-between ${darkMode ? 'bg-white/5 text-white' : 'bg-slate-50 text-slate-900'}`}
                  >
                    {categories.find(c => c.id == formData.category_id)?.name || 'Pilih Kategori'}
                    <ChevronDown className={`transition-transform ${showCategoryDropdown ? 'rotate-180' : ''}`} size={20} />
                  </button>

                  <AnimatePresence>
                    {showCategoryDropdown && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className={`absolute z-50 w-full mt-2 rounded-2xl border shadow-2xl overflow-hidden ${darkMode ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-100'}`}
                      >
                        <div className="max-h-64 overflow-y-auto custom-scrollbar">
                          {categories.map(cat => (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => {
                                setFormData({...formData, category_id: cat.id});
                                setShowCategoryDropdown(false);
                              }}
                              className={`w-full px-6 py-4 text-left font-bold transition-colors ${
                                formData.category_id == cat.id 
                                  ? 'bg-blue-600 text-white' 
                                  : darkMode ? 'text-white hover:bg-white/5' : 'text-slate-900 hover:bg-slate-50'
                              }`}
                            >
                              {cat.name}
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className={`text-[10px] md:text-sm font-black uppercase tracking-widest ${darkMode ? 'text-slate-300' : 'text-slate-900'}`}>Deskripsi Kejadian</label>
              <textarea 
                required
                rows={5}
                placeholder="Ceritakan detail kejadian secara lengkap..."
                className={`w-full px-5 py-3.5 md:px-6 md:py-4 rounded-xl md:rounded-2xl border-none focus:ring-2 focus:ring-blue-500 transition-all font-medium ${darkMode ? 'bg-white/5 text-white placeholder:text-slate-600' : 'bg-slate-50 text-slate-900'}`}
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-6 md:gap-8">
              <div className="space-y-2">
                <label className={`text-[10px] md:text-sm font-black uppercase tracking-widest ${darkMode ? 'text-slate-300' : 'text-slate-900'}`}>Tingkat Prioritas</label>
                <div className="grid grid-cols-3 gap-2 md:gap-4">
                  {['low', 'medium', 'high'].map(p => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setFormData({...formData, priority: p})}
                      className={`py-3 rounded-lg md:rounded-xl font-bold capitalize transition-all text-xs md:text-sm ${
                        formData.priority === p 
                          ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' 
                          : darkMode 
                            ? 'bg-white/5 text-slate-400 hover:bg-white/10' 
                            : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className={`text-[10px] md:text-sm font-black uppercase tracking-widest flex items-center gap-2 ${darkMode ? 'text-slate-300' : 'text-slate-900'}`}>
                  <MapPin size={16} /> Lokasi (Opsional)
                </label>
                <input 
                  type="text"
                  placeholder="Contoh: Depan Toko Maju Jaya"
                  className={`w-full px-5 py-3.5 md:px-6 md:py-4 rounded-xl md:rounded-2xl border-none focus:ring-2 focus:ring-blue-500 transition-all font-medium ${darkMode ? 'bg-white/5 text-white placeholder:text-slate-600' : 'bg-slate-50 text-slate-900'}`}
                  value={formData.location}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                />
                <div className="pt-2 md:pt-4">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Pilih Titik Lokasi pada Peta</p>
                   <MapPicker onLocationSelect={(pos) => setFormData({...formData, latitude: pos.lat, longitude: pos.lng})} />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <label className={`text-[10px] md:text-sm font-black uppercase tracking-widest flex items-center gap-2 ${darkMode ? 'text-slate-300' : 'text-slate-900'}`}>
                <ImageIcon size={18} /> Lampiran Gambar (Maks 5)
              </label>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 md:gap-4">
                {previews.map((src, i) => (
                  <div key={i} className="relative aspect-square rounded-xl md:rounded-2xl overflow-hidden group border border-slate-100">
                    <img src={src} className="w-full h-full object-cover" alt="preview" />
                    <button 
                      type="button"
                      onClick={() => removeImage(i)}
                      className="absolute top-2 right-2 bg-rose-500 text-white p-1.5 rounded-lg opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
                
                {images.length < 5 && (
                  <label className={`aspect-square rounded-xl md:rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all ${
                    darkMode ? 'border-white/10 text-slate-500 hover:border-blue-500 hover:text-blue-500' : 'border-slate-200 text-slate-400 hover:border-blue-500 hover:text-blue-500'
                  }`}>
                    <PlusCircle size={24} />
                    <span className="text-[10px] font-black uppercase mt-2">Tambah</span>
                    <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageChange} />
                  </label>
                )}
              </div>
            </div>

            <div className="pt-4 md:pt-6">
              <button 
                disabled={loading}
                className="w-full btn-primary py-4 md:py-5 rounded-xl md:rounded-2xl flex items-center justify-center gap-3 text-base md:text-lg shadow-2xl shadow-blue-200 disabled:opacity-50"
              >
                {loading ? 'Mengirim...' : <><Send size={20} /> Kirim Laporan</>}
              </button>
              <div className={`mt-4 flex items-center justify-center gap-2 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                <AlertTriangle size={14} />
                <p className="text-[10px] font-bold uppercase tracking-widest text-center">Laporan yang sudah dikirim tidak dapat diubah</p>
              </div>
            </div>
          </form>
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
