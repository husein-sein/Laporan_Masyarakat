'use client';
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
   ShieldCheck,
   MessageSquare,
   BarChart3,
   ArrowRight,
   CheckCircle,
   Zap,
   Globe,
   Lock,
   Headphones,
   FileText,
   Menu,
   X,
   Sun,
   Moon,
   MapPin,
   Phone,
   Mail
} from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";

export default function LandingPage() {
   const { user, loading } = useAuth();
   const { darkMode, toggleTheme } = useTheme();
   const router = useRouter();
   const [isScrolled, setIsScrolled] = useState(false);
   const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

   useEffect(() => {
      const handleScroll = () => setIsScrolled(window.scrollY > 20);
      window.addEventListener('scroll', handleScroll);
      return () => window.removeEventListener('scroll', handleScroll);
   }, []);

   useEffect(() => {
      if (!loading && user) {
         router.push('/dashboard');
      }
   }, [user, loading, router]);

   if (loading) return null;
   if (user) return null;

   const dotPattern = (
      <div className="grid grid-cols-6 gap-[10px]">
         {[...Array(24)].map((_, i) => (
            <span key={i} className={`w-[6px] h-[6px] rounded-full ${darkMode ? 'bg-white/40' : 'bg-slate-300'}`}></span>
         ))}
      </div>
   );

   return (
      <div className={`min-h-screen transition-colors duration-700 ${darkMode ? 'bg-slate-950 text-white' : 'bg-white text-slate-900'} font-['Inter',sans-serif]`}>

         {/* Navbar */}
         <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${isScrolled || mobileMenuOpen ? (darkMode ? 'bg-slate-950/95 border-white/5' : 'bg-white/95 border-slate-200') + ' backdrop-blur-md shadow-sm border-b py-4' : 'bg-transparent py-8'}`}>
            <div className="max-w-7xl mx-auto px-6 md:px-10 flex items-center justify-between">
               <Link href="/" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-3 group/logo">
                  <div className="bg-blue-600 p-2 rounded-lg md:p-2.5 md:rounded-xl text-white shadow-xl shadow-blue-600/20 group-hover/logo:scale-110 transition-transform">
                     <ShieldCheck size={24} className="md:w-7 md:h-7" />
                  </div>
                  <div className="flex flex-col leading-none">
                     <span className={`text-lg md:text-xl font-black tracking-tight ${darkMode || !isScrolled ? 'text-white' : 'text-slate-900'}`}>PENGADUAN</span>
                     <span className={`text-[8px] md:text-[10px] font-bold tracking-[0.15em] uppercase ${darkMode || !isScrolled ? 'text-blue-400' : 'text-blue-600'}`}>MASYARAKAT</span>
                  </div>
               </Link>

               {/* Desktop Menu */}
               <div className="hidden lg:flex items-center gap-10">
                  <div className="flex items-center gap-8">
                     <a href="#tentang" className={`text-sm font-bold transition-colors ${darkMode ? 'text-white/60 hover:text-white' : 'text-slate-500 hover:text-blue-600'}`}>Tentang Kami</a>
                     <a href="#layanan" className={`text-sm font-bold transition-colors ${darkMode ? 'text-white/60 hover:text-white' : 'text-slate-500 hover:text-blue-600'}`}>Layanan</a>
                     <a href="#statistik" className={`text-sm font-bold transition-colors ${darkMode ? 'text-white/60 hover:text-white' : 'text-slate-500 hover:text-blue-600'}`}>Statistik</a>
                     <a href="#kontak" className={`text-sm font-bold transition-colors ${darkMode ? 'text-white/60 hover:text-white' : 'text-slate-500 hover:text-blue-600'}`}>Kontak</a>
                  </div>

                  <button
                     onClick={toggleTheme}
                     className={`p-2.5 rounded-xl transition-all ${darkMode ? 'bg-white/5 text-yellow-400 hover:bg-white/10' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 shadow-sm'}`}
                  >
                     {darkMode ? <Moon size={20} /> : <Sun size={20} />}
                  </button>

                  <div className={`h-4 w-[1px] ${darkMode ? 'bg-white/10' : 'bg-slate-200'} mx-2`}></div>
                  <Link href="/login" className={`text-sm font-black transition-colors hover:text-blue-400 ${darkMode || !isScrolled ? 'text-white' : 'text-slate-900'}`}>MASUK</Link>
                  <Link href="/register" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3.5 rounded-xl text-sm font-black shadow-xl shadow-blue-600/20 transition-all hover:scale-105 active:scale-95 uppercase tracking-wider">
                     Daftar Sekarang
                  </Link>
               </div>

               {/* Mobile Menu Toggle */}
               <div className="lg:hidden flex items-center gap-4">
                  <button
                     onClick={toggleTheme}
                     className={`p-2 rounded-lg transition-all ${darkMode ? 'bg-white/5 text-yellow-400' : 'bg-slate-100 text-slate-600'}`}
                  >
                     {darkMode ? <Moon size={20} /> : <Sun size={20} />}
                  </button>
                  <button 
                     onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                     className={`p-2 rounded-lg ${darkMode || !isScrolled ? 'text-white' : 'text-slate-900'}`}
                  >
                     {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
                  </button>
               </div>
            </div>

            {/* Mobile Menu Overlay */}
            <AnimatePresence>
               {mobileMenuOpen && (
                  <motion.div
                     initial={{ opacity: 0, height: 0 }}
                     animate={{ opacity: 1, height: 'auto' }}
                     exit={{ opacity: 0, height: 0 }}
                     className={`lg:hidden overflow-hidden ${darkMode ? 'bg-slate-950' : 'bg-white'} border-t border-white/5 mt-4`}
                  >
                     <div className="flex flex-col p-6 gap-6">
                        <a href="#tentang" onClick={() => setMobileMenuOpen(false)} className="text-lg font-bold">Tentang Kami</a>
                        <a href="#layanan" onClick={() => setMobileMenuOpen(false)} className="text-lg font-bold">Layanan</a>
                        <a href="#statistik" onClick={() => setMobileMenuOpen(false)} className="text-lg font-bold">Statistik</a>
                        <a href="#kontak" onClick={() => setMobileMenuOpen(false)} className="text-lg font-bold">Kontak</a>
                        <div className="h-[1px] bg-white/5 w-full"></div>
                        <Link href="/login" className="text-lg font-black text-blue-500">MASUK</Link>
                        <Link href="/register" className="bg-blue-600 text-white text-center py-4 rounded-xl font-black uppercase tracking-wider">
                           Daftar Sekarang
                        </Link>
                     </div>
                  </motion.div>
               )}
            </AnimatePresence>
         </nav>

         {/* Hero Section */}
         <section className="relative min-h-screen overflow-hidden flex items-center pt-24 lg:pt-0">
            <img
               src="https://images.unsplash.com/photo-1521791136064-7986c2920216?q=80&w=2070&auto=format&fit=crop"
               className="absolute inset-0 w-full h-full object-cover"
               alt="Background"
            />
            <div className={`absolute inset-0 transition-opacity duration-1000 ${darkMode ? 'bg-gradient-to-r from-slate-950/98 via-slate-950/80 to-blue-900/20' : 'bg-gradient-to-r from-blue-900/95 via-blue-800/80 to-blue-900/10 opacity-90'}`}></div>
            <div className="absolute top-28 left-16 hidden lg:block z-10">{dotPattern}</div>

            <div className="relative z-20 max-w-7xl mx-auto px-6 md:px-12 w-full">
               <motion.div
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8 }}
                  className="max-w-4xl"
               >
                  <h1 className="text-white text-5xl md:text-8xl lg:text-[9rem] font-black uppercase leading-[0.9] md:leading-[0.85] tracking-tighter italic">
                     Pengaduan
                     <br />
                     <span className="text-blue-500 drop-shadow-[0_10px_30px_rgba(37,99,235,0.5)]">Masyarakat</span>
                  </h1>

                  <div className="w-20 md:w-32 h-1.5 md:h-2.5 bg-yellow-400 rounded-full mt-6 md:mt-10"></div>

                  <p className="mt-8 md:mt-12 text-lg md:text-2xl text-white/90 leading-relaxed max-w-2xl font-semibold uppercase tracking-wide">
                     Sampaikan keluhan, kritik, saran, atau laporan Anda
                     secara <span className="text-yellow-400">cepat, aman, dan transparan</span>.
                  </p>

                  <div className="flex flex-col sm:flex-row gap-4 md:gap-6 mt-10 md:mt-14">
                     <Link href="/register" className="bg-white text-blue-900 hover:bg-slate-100 px-8 md:px-12 py-4 md:py-5 rounded-xl md:rounded-2xl font-black text-lg md:text-xl transition-all shadow-[0_20px_50px_rgba(255,255,255,0.2)] hover:scale-105 active:scale-95 flex items-center justify-center gap-3 group uppercase">
                        Lapor Sekarang <ArrowRight size={24} className="group-hover:translate-x-2 transition-transform" />
                     </Link>

                     <Link href="/login" className="border-2 border-white/30 bg-white/5 backdrop-blur-md text-white hover:bg-white/10 px-8 md:px-12 py-4 md:py-5 rounded-xl md:rounded-2xl font-black text-lg md:text-xl transition-all flex items-center justify-center uppercase">
                        Masuk Dashboard
                     </Link>
                  </div>

                  <div className="mt-16 md:mt-20 flex items-center gap-4 md:gap-6 text-white">
                     <div className="flex -space-x-3 md:-space-x-4">
                        {[1, 2, 3].map(i => (
                           <div key={i} className={`w-10 h-10 md:w-14 md:h-14 rounded-full border-2 md:border-4 ${darkMode ? 'border-slate-900' : 'border-white/20'} bg-blue-${i}00 shadow-xl`}></div>
                        ))}
                     </div>
                     <div>
                        <h4 className="font-black text-lg md:text-xl uppercase tracking-tighter">Sistem Pelaporan Digital</h4>
                        <p className="text-white/60 text-[10px] md:text-sm font-bold uppercase tracking-widest mt-1">Real-time • Secure • Verified</p>
                     </div>
                  </div>
               </motion.div>
            </div>
            <div className={`absolute bottom-0 left-0 w-full h-40 bg-gradient-to-t ${darkMode ? 'from-slate-950' : 'from-blue-900/30'} to-transparent`}></div>
         </section>

         {/* Stats Section */}
         <section id="statistik" className={`py-20 md:py-32 px-6 border-b transition-colors duration-700 ${darkMode ? 'bg-slate-950 border-white/5' : 'bg-white border-slate-100'}`}>
            <div className="max-w-7xl mx-auto">
               <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-12 md:gap-16">
                  {[
                     { label: 'Laporan Masuk', val: '2,840+', icon: <FileText className="text-blue-600" /> },
                     { label: 'Tingkat Selesai', val: '98.5%', icon: <CheckCircle className="text-green-500" /> },
                     { label: 'Kecepatan Respon', val: '45 Menit', icon: <Zap className="text-yellow-500" /> },
                     { label: 'Unit Terintegrasi', val: '12 Unit', icon: <Globe className="text-blue-400" /> }
                  ].map((s, i) => (
                     <div key={i} className="text-center space-y-4 group">
                        <div className={`w-14 h-14 md:w-16 md:h-16 mx-auto rounded-2xl flex items-center justify-center transition-all group-hover:scale-110 group-hover:rotate-6 ${darkMode ? 'bg-white/5' : 'bg-slate-50 shadow-inner'}`}>
                           {s.icon}
                        </div>
                        <h3 className={`text-4xl md:text-5xl font-black italic tracking-tighter ${darkMode ? 'text-white' : 'text-slate-900'}`}>{s.val}</h3>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">{s.label}</p>
                     </div>
                  ))}
               </div>
            </div>
         </section>

         {/* Feature Grid */}
         <section id="layanan" className={`py-20 md:py-32 px-6 transition-colors duration-700 ${darkMode ? 'bg-slate-950' : 'bg-slate-50'}`}>
            <div className="max-w-7xl mx-auto">
               <div className="text-center mb-16 md:mb-24 space-y-4">
                  <h2 className={`text-3xl md:text-6xl font-black uppercase tracking-tighter italic ${darkMode ? 'text-white' : 'text-slate-900'}`}>Layanan Digital Unggulan</h2>
                  <p className="text-blue-500 font-black uppercase text-[10px] md:text-[12px] tracking-[0.3em] md:tracking-[0.5em]">Inovasi Tiada Henti Untuk Masyarakat</p>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
                  {[
                     {
                        title: 'RESPON KILAT',
                        desc: 'Algoritma cerdas kami memastikan setiap laporan diteruskan ke unit terkait dalam hitungan detik.',
                        icon: <Zap size={32} />
                     },
                     {
                        title: 'KEAMANAN MILITER',
                        desc: 'Enkripsi end-to-end menjamin data pribadi Anda tidak akan pernah bocor ke pihak yang tidak bertanggung jawab.',
                        icon: <Lock size={32} />
                     },
                     {
                        title: 'PENDAMPINGAN 24/7',
                        desc: 'Tim helpdesk kami selalu siaga membantu kendala teknis yang Anda alami kapan saja.',
                        icon: <Headphones size={32} />
                     }
                  ].map((item, i) => (
                     <div key={i} className={`p-8 md:p-14 rounded-[2rem] md:rounded-[4rem] border transition-all duration-500 group relative overflow-hidden ${darkMode ? 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-blue-500/30' : 'bg-white border-slate-100 hover:shadow-2xl shadow-xl shadow-slate-200/50'}`}>
                        <div className={`w-16 h-16 md:w-20 md:h-20 rounded-2xl md:rounded-3xl flex items-center justify-center mb-8 md:mb-10 transition-all group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white ${darkMode ? 'bg-blue-600/10 text-blue-500' : 'bg-blue-50 text-blue-600'}`}>
                           {item.icon}
                        </div>
                        <h3 className={`text-xl md:text-2xl font-black mb-4 md:mb-6 uppercase tracking-tight italic ${darkMode ? 'text-white' : 'text-slate-900'}`}>{item.title}</h3>
                        <p className={`text-base md:text-lg font-medium leading-relaxed ${darkMode ? 'text-white/50' : 'text-slate-600'}`}>{item.desc}</p>
                        <div className="absolute top-0 right-0 p-8 opacity-0 group-hover:opacity-10 transition-opacity">
                           <ShieldCheck size={100} />
                        </div>
                     </div>
                  ))}
               </div>
            </div>
         </section>

         {/* Info Section */}
         <section id="tentang" className={`py-20 md:py-32 px-6 transition-colors duration-700 ${darkMode ? 'bg-black' : 'bg-white'}`}>
            <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16 md:gap-24">
               <div className="flex-1 space-y-8 md:space-y-12">
                  <h2 className={`text-3xl md:text-7xl font-black uppercase tracking-tighter italic leading-[0.95] md:leading-[0.9] ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                     Membangun <br />
                     <span className="text-blue-600 underline decoration-yellow-400">Transparansi</span> <br />
                     Untuk Negeri.
                  </h2>
                  <p className={`text-lg md:text-xl font-medium leading-relaxed ${darkMode ? 'text-white/60' : 'text-slate-600'}`}>
                     BBPP Batu berkomitmen untuk menjadi garda terdepan dalam pelayanan publik yang akuntabel. Melalui sistem ini, kami mengundang Anda untuk berkontribusi dalam membangun institusi yang lebih baik.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-8 pt-4 md:pt-6">
                     {[
                        'Enkripsi Data Pelapor',
                        'Tracking Status Laporan',
                        'Notifikasi WhatsApp Otomatis',
                        'Integrasi Seluruh Unit'
                     ].map((text, i) => (
                        <div key={i} className={`flex items-center gap-4 md:gap-5 font-black uppercase tracking-widest text-xs md:text-sm ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                           <div className="w-7 h-7 md:w-8 md:h-8 rounded-lg md:rounded-xl bg-blue-600 flex items-center justify-center text-white shrink-0 shadow-lg shadow-blue-600/20">
                              <CheckCircle size={16} />
                           </div>
                           {text}
                        </div>
                     ))}
                  </div>
               </div>
               <div className="flex-1 relative group w-full">
                  <div className={`rounded-[3rem] md:rounded-[5rem] aspect-[4/5] overflow-hidden transition-all duration-700 border-4 md:border-8 ${darkMode ? 'border-white/5 bg-slate-900' : 'border-slate-100 bg-slate-50'}`}>
                     <img
                        src="https://images.unsplash.com/photo-1551434678-e076c223a692?q=80&w=2000"
                        className="w-full h-full object-cover opacity-60 grayscale group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-1000 scale-110 group-hover:scale-100"
                        alt="Team Working"
                     />
                     <div className="absolute inset-0 bg-gradient-to-t from-blue-900/40 to-transparent"></div>
                  </div>
                  <div className={`absolute -bottom-6 -left-6 md:-bottom-12 md:-left-12 p-8 md:p-12 rounded-[2rem] md:rounded-[4rem] border transition-all ${darkMode ? 'bg-slate-900 border-white/10 shadow-[0_30px_60px_rgba(0,0,0,0.5)]' : 'bg-white border-slate-100 shadow-2xl'}`}>
                     <p className="text-5xl md:text-7xl font-black text-blue-600 italic tracking-tighter leading-none mb-2">24/7</p>
                     <p className="text-[10px] md:text-[12px] font-black text-slate-500 uppercase tracking-[0.3em] md:tracking-[0.5em] ml-2">Layanan Tanpa Henti</p>
                  </div>
               </div>
            </div>
         </section>

         {/* Footer */}
         <footer id="kontak" className={`py-20 md:py-32 px-6 border-t transition-colors duration-700 ${darkMode ? 'bg-slate-950 border-white/5' : 'bg-slate-900 border-slate-800'} text-white`}>
            <div className="max-w-7xl mx-auto">
               <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 md:gap-20 mb-20 md:mb-32">
                  <div className="col-span-1 lg:col-span-2 space-y-8 md:space-y-12">
                     <div className="flex items-center gap-4">
                        <div className="bg-blue-600 p-2.5 rounded-xl text-white shadow-xl shadow-blue-600/30">
                           <ShieldCheck size={28} />
                        </div>
                        <span className="text-2xl md:text-3xl font-black tracking-tighter italic uppercase">PENGADUAN <span className="text-blue-500">MASYARAKAT</span></span>
                     </div>
                     <p className="text-white/40 text-lg md:text-xl font-medium max-w-xl leading-relaxed">
                        Layanan pengaduan digital resmi untuk menyampaikan aspirasi, keluhan, dan laporan masyarakat secara aman, cepat, dan transparan.
                     </p>
                     <div className="flex gap-4 md:gap-6">
                        {[1, 2, 3, 4].map(i => (
                           <div key={i} className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-white/5 border border-white/5 hover:bg-blue-600 transition-all cursor-pointer"></div>
                        ))}
                     </div>
                  </div>
                  <div className="space-y-8 md:space-y-10">
                     <h4 className="font-black text-sm uppercase tracking-[0.3em] md:tracking-[0.5em] text-blue-500">Navigasi Cepat</h4>
                     <ul className="space-y-4 md:space-y-5 text-white/40 font-black uppercase text-[10px] md:text-xs tracking-widest">
                        <li><a href="#tentang" className="hover:text-white transition-colors">Tentang Balai</a></li>
                        <li><a href="#layanan" className="hover:text-white transition-colors">Portal Layanan</a></li>
                        <li><a href="#statistik" className="hover:text-white transition-colors">Data Statistik</a></li>
                        <li><Link href="/register" className="hover:text-white transition-colors">Daftar Akun</Link></li>
                     </ul>
                  </div>
                  <div className="space-y-8 md:space-y-10">
                     <h4 className="font-black text-sm uppercase tracking-[0.3em] md:tracking-[0.5em] text-blue-500">Hubungi Kami</h4>
                     <ul className="space-y-6 md:space-y-8 text-white/40 font-bold text-sm leading-relaxed">
                        <li className="flex items-start gap-4 md:gap-5">
                           <MapPin size={24} className="text-blue-500 shrink-0 mt-1" />
                           <span>Jl. M. Yusuf Raya, Kota Depok, Jawa Barat</span>
                        </li>
                        <li className="flex items-center gap-4 md:gap-5">
                           <Phone size={24} className="text-blue-500 shrink-0" />
                           <span>(0341) 591302 / 591303</span>
                        </li>
                        <li className="flex items-center gap-4 md:gap-5">
                           <Mail size={24} className="text-blue-500 shrink-0" />
                           <span>seeinn30@gmail.com</span>
                        </li>
                     </ul>
                  </div>
               </div>
               <div className="pt-10 md:pt-20 border-t border-white/5 text-center flex flex-col md:flex-row items-center justify-between gap-6">
                  <p className="text-white/20 text-[9px] md:text-[10px] font-black uppercase tracking-[0.3em] md:tracking-[0.5em]">
                     &copy; 2026 Pengaduan Masyarakat. All rights reserved.
                  </p>
                  <div className="flex gap-6 md:gap-10 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                     <a href="#" className="hover:text-white">Privacy Policy</a>
                     <a href="#" className="hover:text-white">Terms of Service</a>
                  </div>
               </div>
            </div>
         </footer>
      </div>
   );
}
