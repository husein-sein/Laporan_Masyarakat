'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  HelpCircle, 
  FileText, 
  ShieldCheck, 
  MessageSquare, 
  ChevronDown, 
  ExternalLink,
  LifeBuoy,
  BookOpen,
  ArrowRight,
  Mail,
  Smartphone,
  ChevronLeft
} from 'lucide-react';
import { useTheme } from "@/context/ThemeContext";
import DashboardLayout from '@/components/DashboardLayout';
import Link from 'next/link';

export default function HelpPage() {
  const { darkMode } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFaq, setActiveFaq] = useState(null);

  const categories = [
    {
      title: 'Panduan Laporan',
      desc: 'Pelajari cara membuat pengaduan yang efektif dan benar.',
      icon: <FileText className="text-blue-600" size={28} />,
      link: '#',
      color: 'bg-blue-600/10'
    },
    {
      title: 'Keamanan Akun',
      desc: 'Tips menjaga kerahasiaan identitas dan data pribadi Anda.',
      icon: <ShieldCheck className="text-emerald-600" size={28} />,
      link: '#',
      color: 'bg-emerald-600/10'
    },
    {
      title: 'Status & Proses',
      desc: 'Pahami alur verifikasi hingga penyelesaian laporan.',
      icon: <BookOpen className="text-violet-600" size={28} />,
      link: '#',
      color: 'bg-violet-600/10'
    }
  ];

  const faqs = [
    {
      q: "Berapa lama waktu yang dibutuhkan untuk verifikasi laporan?",
      a: "Proses verifikasi awal biasanya memakan waktu 1-2 hari kerja. Tim admin akan memeriksa kelengkapan data dan kejelasan aduan Anda sebelum diteruskan ke instansi terkait."
    },
    {
      q: "Apakah identitas saya akan ditampilkan secara publik?",
      a: "Tidak. Kami sangat menjamin privasi pelapor. Nama Anda hanya akan terlihat oleh administrator sistem untuk keperluan validasi, dan tidak akan dipublikasikan ke publik tanpa izin."
    },
    {
      q: "Apa yang harus saya lakukan jika laporan saya ditolak?",
      a: "Jika laporan ditolak, silakan baca alasan penolakan di detail laporan. Anda bisa mengedit dan mengirimkan kembali laporan dengan bukti yang lebih lengkap atau narasi yang lebih jelas."
    },
    {
      q: "Bisakah saya membatalkan laporan yang sudah terkirim?",
      a: "Laporan yang sudah berstatus 'Proses' tidak dapat dibatalkan. Namun, jika status masih 'Pending', Anda bisa menghubungi tim admin melalui fitur chat atau email bantuan."
    }
  ];

  const filteredFaqs = faqs.filter(faq => 
    faq.q.toLowerCase().includes(searchQuery.toLowerCase()) || 
    faq.a.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-12 pb-20">
        
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-slate-500 font-bold hover:text-blue-600 transition-colors group px-4">
          <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> Kembali ke Dashboard
        </Link>

        {/* Header Section */}
        <div className="relative overflow-hidden rounded-[3rem] bg-blue-600 p-8 md:p-16 text-white shadow-2xl shadow-blue-600/20">
          <div className="relative z-10 max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 mb-6"
            >
              <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md">
                <LifeBuoy size={24} />
              </div>
              <span className="font-black uppercase tracking-[0.3em] text-xs">Pusat Bantuan</span>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-4xl md:text-6xl font-black tracking-tighter mb-8 italic"
            >
              Ada yang bisa kami <br /> <span className="text-yellow-400">bantu</span>, Bro?
            </motion.h1>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="relative"
            >
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={24} />
              <input 
                type="text"
                placeholder="Cari solusi atau pertanyaan..."
                className="w-full pl-16 pr-8 py-6 bg-white rounded-[2rem] text-slate-900 font-bold shadow-2xl outline-none focus:ring-4 focus:ring-yellow-400/50 transition-all placeholder:text-slate-400"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </motion.div>
          </div>

          {/* Decorative Elements */}
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/10 rounded-full blur-[100px]"></div>
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-blue-400/20 rounded-full blur-[80px]"></div>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {categories.map((cat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + (idx * 0.1) }}
              className={`group p-8 rounded-[2.5rem] border transition-all duration-500 hover:-translate-y-2 cursor-pointer ${
                darkMode ? 'bg-slate-900 border-white/5 hover:border-blue-500/50' : 'bg-white border-slate-100 hover:shadow-2xl hover:shadow-slate-200'
              }`}
            >
              <div className={`w-16 h-16 rounded-2xl ${cat.color} flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500`}>
                {cat.icon}
              </div>
              <h3 className="text-xl font-black mb-4 uppercase tracking-tighter italic">{cat.title}</h3>
              <p className={`text-sm leading-relaxed mb-8 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                {cat.desc}
              </p>
              <div className="flex items-center gap-2 text-blue-600 font-black text-xs uppercase tracking-widest">
                Lihat Selengkapnya <ArrowRight size={14} />
              </div>
            </motion.div>
          ))}
        </div>

        {/* FAQ Section */}
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-black tracking-tighter uppercase italic">Pertanyaan Umum</h2>
              <div className="w-12 h-1.5 bg-yellow-400 rounded-full mt-2"></div>
            </div>
            <HelpCircle size={32} className="text-slate-300 dark:text-white/10" />
          </div>

          <div className="grid gap-4">
            <AnimatePresence>
              {filteredFaqs.length > 0 ? (
                filteredFaqs.map((faq, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className={`rounded-3xl border transition-all ${
                      darkMode ? 'bg-slate-900/50 border-white/5' : 'bg-white border-slate-100 shadow-sm'
                    } ${activeFaq === idx ? (darkMode ? 'border-blue-500/50 bg-blue-600/5' : 'border-blue-200 bg-blue-50/50') : ''}`}
                  >
                    <button 
                      onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                      className="w-full flex items-center justify-between p-6 md:p-8 text-left"
                    >
                      <span className="font-black md:text-lg pr-8">{faq.q}</span>
                      <motion.div
                        animate={{ rotate: activeFaq === idx ? 180 : 0 }}
                        className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-colors ${activeFaq === idx ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-white/5'}`}
                      >
                        <ChevronDown size={20} />
                      </motion.div>
                    </button>
                    <AnimatePresence>
                      {activeFaq === idx && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className={`px-8 pb-8 text-sm md:text-base leading-relaxed ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                            <div className="pt-4 border-t border-dashed border-slate-200 dark:border-white/10">
                              {faq.a}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-20 bg-slate-100 dark:bg-white/5 rounded-[3rem]">
                  <Search size={48} className="mx-auto text-slate-300 mb-4" />
                  <p className="font-black uppercase tracking-widest text-slate-400">Oops, pertanyaan tidak ditemukan!</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Support Section */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className={`p-10 md:p-16 rounded-[3rem] border-2 border-dashed text-center space-y-8 ${
            darkMode ? 'bg-slate-900/30 border-white/10' : 'bg-blue-50/30 border-blue-100'
          }`}
        >
          <div className="max-w-xl mx-auto space-y-6">
            <div className="bg-blue-600 w-16 h-16 rounded-3xl flex items-center justify-center text-white shadow-xl shadow-blue-600/30 mx-auto">
              <MessageSquare size={32} />
            </div>
            <h2 className="text-3xl font-black tracking-tighter uppercase italic">Masih Belum Terjawab?</h2>
            <p className={darkMode ? 'text-slate-400' : 'text-slate-500'}>
              Jangan sungkan untuk menghubungi tim dukungan kami. Kami siap membantu Anda 24/7 untuk memastikan setiap aspirasi tersampaikan dengan baik.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-5 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-blue-700 transition-all hover:-translate-y-1 shadow-lg shadow-blue-600/30">
              <Smartphone size={18} /> Hubungi via WhatsApp
            </button>
            <button className={`w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-5 rounded-2xl font-black uppercase tracking-widest text-xs transition-all hover:-translate-y-1 ${
              darkMode ? 'bg-white/5 text-white hover:bg-white/10 border border-white/10' : 'bg-white text-slate-900 hover:bg-slate-50 border border-slate-200'
            }`}>
              <Mail size={18} /> Kirim Email
            </button>
          </div>
        </motion.div>

      </div>
    </DashboardLayout>
  );
}
