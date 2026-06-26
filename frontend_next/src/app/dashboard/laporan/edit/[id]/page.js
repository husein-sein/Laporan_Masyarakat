'use client';
import { useState, useEffect, use } from 'react';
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
  PlusCircle,
  Loader2,
  Save
} from 'lucide-react';
import Link from 'next/link';
import dynamic from 'next/dynamic';

const MapPicker = dynamic(() => import('@/components/MapPicker'), { 
  ssr: false,
  loading: () => <div className="h-[300px] bg-slate-100 dark:bg-white/5 animate-pulse rounded-2xl flex items-center justify-center text-slate-400 font-bold uppercase tracking-widest text-xs">Memuat Peta...</div>
});

export default function EditLaporan({ params: paramsPromise }) {
  const params = use(paramsPromise);
  const { id } = params;
  const router = useRouter();
  const { darkMode } = useTheme();
  
  const [categories, setCategories] = useState([]);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category_id: '',
    location: '',
    priority: 'low',
    latitude: -6.200000,
    longitude: 106.816666
  });

  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [previews, setPreviews] = useState([]);

  useEffect(() => {
    fetchInitialData();
  }, [id]);

  const fetchInitialData = async () => {
    try {
      const [catRes, lapRes] = await Promise.all([
        api.get('/categories'),
        api.get(`/laporan/${id}`)
      ]);
      
      setCategories(catRes.data.data || []);
      
      const lapData = lapRes.data.data;
      setFormData({
        title: lapData.title,
        description: lapData.description,
        category_id: lapData.category_id,
        location: lapData.location || '',
        priority: lapData.priority || 'low',
        latitude: parseFloat(lapData.latitude) || -6.200000,
        longitude: parseFloat(lapData.longitude) || 106.816666
      });
      setExistingImages(lapData.images || []);
    } catch (err) {
      console.error(err);
      alert("Gagal memuat data laporan");
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setNewImages(prev => [...prev, ...files]);
    
    const newPreviews = files.map(file => URL.createObjectURL(file));
    setPreviews(prev => [...prev, ...newPreviews]);
  };

  const removeNewImage = (index) => {
    setNewImages(prev => prev.filter((_, i) => i !== index));
    setPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const data = new FormData();
      Object.keys(formData).forEach(key => {
        data.append(key, formData[key]);
      });
      
      // Append new images
      newImages.forEach(file => {
        data.append('images', file);
      });

      // Keep track of existing images (simplification: assume all existing are kept or handled by backend)
      // If we wanted to allow deleting existing images, we'd need a field for that.
      
      await api.put(`/laporan/${id}`, data);
      alert('Laporan berhasil diperbarui!');
      router.push(`/dashboard/laporan/${id}`);
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal memperbarui laporan');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <DashboardLayout><div className="p-20 text-center font-black text-slate-300">Menyiapkan Form Edit...</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-8 pb-20">
        <Link href={`/dashboard/laporan/${id}`} className={`inline-flex items-center gap-2 font-bold transition-colors ${darkMode ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-blue-600'}`}>
          <ChevronLeft size={20} /> Batal Edit
        </Link>

        <div className="space-y-2">
          <h1 className={`text-4xl font-black italic tracking-tighter uppercase ${darkMode ? 'text-white' : 'text-slate-900'}`}>
            Edit <span className="text-blue-600">Laporan</span>
          </h1>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Perbarui informasi aspirasi Anda</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Main Card */}
          <div className={`p-10 rounded-[3rem] border shadow-2xl transition-all duration-500 ${darkMode ? 'bg-slate-900 border-white/5' : 'bg-white border-slate-100 shadow-slate-200/50'}`}>
            <div className="space-y-10">
              
              <div className="space-y-2">
                <label className={`text-sm font-black uppercase tracking-widest ${darkMode ? 'text-slate-300' : 'text-slate-900'}`}>Judul Laporan</label>
                <input 
                  type="text"
                  required
                  placeholder="Contoh: Jalan Rusak di Kemang"
                  className={`w-full px-6 py-4 rounded-2xl outline-none transition-all font-bold text-lg border-2 ${darkMode ? 'bg-white/5 border-transparent focus:border-blue-600 text-white' : 'bg-slate-50 border-transparent focus:border-blue-600 text-slate-900'}`}
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                />
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className={`text-sm font-black uppercase tracking-widest ${darkMode ? 'text-slate-300' : 'text-slate-900'}`}>Lokasi (Nama Jalan/Tempat)</label>
                  <div className="relative">
                    <MapPin className="absolute left-6 top-1/2 -translate-y-1/2 text-blue-600" size={18} />
                    <input 
                      type="text"
                      placeholder="Masukkan nama lokasi..."
                      className={`w-full pl-14 pr-6 py-4 rounded-2xl outline-none transition-all font-bold border-2 ${darkMode ? 'bg-white/5 border-transparent focus:border-blue-600 text-white' : 'bg-slate-50 border-transparent focus:border-blue-600 text-slate-900'}`}
                      value={formData.location}
                      onChange={(e) => setFormData({...formData, location: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2 relative">
                  <label className={`text-sm font-black uppercase tracking-widest ${darkMode ? 'text-slate-300' : 'text-slate-900'}`}>Kategori</label>
                  <div className="relative">
                    <button 
                      type="button"
                      onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
                      className={`w-full px-6 py-4 rounded-2xl border-none focus:ring-2 focus:ring-blue-500 transition-all font-bold text-left flex items-center justify-between ${darkMode ? 'bg-white/5 text-white' : 'bg-slate-50 text-slate-900'}`}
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
                <label className={`text-sm font-black uppercase tracking-widest ${darkMode ? 'text-slate-300' : 'text-slate-900'}`}>Deskripsi Kejadian</label>
                <textarea 
                  required
                  placeholder="Ceritakan secara detail kronologi atau masalah yang terjadi..."
                  className={`w-full px-6 py-4 rounded-3xl outline-none transition-all font-medium border-2 min-h-[150px] ${darkMode ? 'bg-white/5 border-transparent focus:border-blue-600 text-white' : 'bg-slate-50 border-transparent focus:border-blue-600 text-slate-900'}`}
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                />
              </div>

              <div className="space-y-6">
                <label className={`text-sm font-black uppercase tracking-widest ${darkMode ? 'text-slate-300' : 'text-slate-900'}`}>Pilih Titik Lokasi pada Peta</label>
                <div className={`rounded-3xl overflow-hidden border-4 ${darkMode ? 'border-white/5' : 'border-slate-50'}`}>
                  <MapPicker onLocationSelect={(pos) => setFormData({...formData, latitude: pos.lat, longitude: pos.lng})} />
                </div>
              </div>
            </div>
          </div>

          {/* Media Card */}
          <div className={`p-10 rounded-[3rem] border shadow-2xl transition-all duration-500 ${darkMode ? 'bg-slate-900 border-white/5' : 'bg-white border-slate-100 shadow-slate-200/50'}`}>
            <div className="space-y-6">
              <label className={`text-sm font-black uppercase tracking-widest ${darkMode ? 'text-slate-300' : 'text-slate-900'}`}>Lampiran Foto Baru (Opsional)</label>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {/* Existing Images */}
                {existingImages.map((img, i) => (
                  <div key={`ex-${i}`} className="relative aspect-square rounded-2xl overflow-hidden border-2 border-blue-500/30">
                    <img src={`http://localhost:5000/${img}`} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-blue-600/20 flex items-center justify-center">
                       <span className="bg-blue-600 text-white text-[8px] font-black px-2 py-1 rounded">LAMA</span>
                    </div>
                  </div>
                ))}

                {/* Previews of New Images */}
                {previews.map((url, i) => (
                  <div key={i} className="relative aspect-square rounded-2xl overflow-hidden border-2 border-emerald-500/30">
                    <img src={url} className="w-full h-full object-cover" />
                    <button 
                      type="button"
                      onClick={() => removeNewImage(i)}
                      className="absolute top-2 right-2 bg-rose-500 text-white p-1.5 rounded-lg shadow-lg hover:scale-110 transition-transform"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
                
                <label className={`aspect-square rounded-2xl border-4 border-dashed flex flex-col items-center justify-center gap-2 cursor-pointer transition-all ${darkMode ? 'bg-white/5 border-white/10 hover:border-blue-500 hover:bg-white/10' : 'bg-slate-50 border-slate-200 hover:border-blue-600 hover:bg-blue-50'}`}>
                  <PlusCircle size={32} className="text-blue-600" />
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tambah Foto</span>
                  <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageChange} />
                </label>
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <button 
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-6 rounded-[2rem] font-black text-sm uppercase tracking-widest shadow-2xl shadow-blue-600/30 flex items-center justify-center gap-3 transition-all active:scale-95 disabled:opacity-50"
            >
              {isSubmitting ? <Loader2 size={24} className="animate-spin" /> : <Save size={24} />}
              SIMPAN PERUBAHAN
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
