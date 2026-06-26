'use client';
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import { 
  LayoutDashboard, 
  FileText, 
  Users, 
  PlusCircle, 
  Bell,
  Search,
  ShieldCheck,
  LogOut,
  ChevronRight,
  Menu,
  X,
  User,
  Sun,
  Moon,
  Settings,
  HelpCircle,
  ArrowLeft,
  Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function DashboardLayout({ children }) {
  const { user, loading, logout } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const [notifications, setNotifications] = useState([]);
  const [showNotif, setShowNotif] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (mobile) setIsSidebarOpen(false);
      else setIsSidebarOpen(true);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 10000);
      return () => clearInterval(interval);
    }
  }, [user]);

  // Close sidebar on navigation on mobile
  useEffect(() => {
    if (isMobile) setIsSidebarOpen(false);
  }, [pathname, isMobile]);

  const fetchNotifications = async () => {
    // Vanilla JS way to get cookie to avoid import issues
    const token = typeof document !== 'undefined' 
      ? document.cookie.split('; ').find(row => row.startsWith('token='))?.split('=')[1] 
      : null;

    if (!token) return; 

    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.data || []);
    } catch (err) {
      if (err.response?.status === 401) {
        // Silently ignore 401 for notifications as it's a background task
        return;
      }
    }
  };


  const markRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      fetchNotifications();
    } catch (err) {}
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const getFullUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http') || path.startsWith('blob:') || path.startsWith('data:')) return path;
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `http://localhost:5000${cleanPath}`;
  };

  if (loading || !user) {
    return (
      <div className={`h-screen flex items-center justify-center transition-colors duration-500 ${darkMode ? 'bg-slate-950' : 'bg-white'}`}>
        <div className="flex flex-col items-center gap-6">
          <div className="w-16 h-16 border-4 border-slate-100 dark:border-white/5 border-t-blue-600 rounded-full animate-spin"></div>
          <p className="text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest text-xs">Otorisasi Sistem...</p>
        </div>
      </div>
    );
  }

  const menuItems = {
    user: [
      { name: 'DASHBOARD', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
      { name: 'EXPLORE LAPORAN', path: '/dashboard/feed', icon: <Activity size={20} /> },
      { name: 'BUAT LAPORAN', path: '/dashboard/laporan/baru', icon: <PlusCircle size={20} /> },
      { name: 'PROFIL SAYA', path: '/dashboard/profile', icon: <User size={20} /> },
      { name: 'BANTUAN', path: '/dashboard/help', icon: <HelpCircle size={20} /> },
    ],
    admin: [
      { name: 'DASHBOARD', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
      { name: 'EXPLORE LAPORAN', path: '/dashboard/feed', icon: <Activity size={20} /> },
      { name: 'MODERASI LAPORAN', path: '/dashboard/admin', icon: <LayoutDashboard size={20} /> },
      { name: 'PROFIL SAYA', path: '/dashboard/profile', icon: <User size={20} /> },
    ],
    superadmin: [
      { name: 'DASHBOARD', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
      { name: 'EXPLORE LAPORAN', path: '/dashboard/feed', icon: <Activity size={20} /> },
      { name: 'KONTROL SISTEM', path: '/dashboard/superadmin', icon: <LayoutDashboard size={20} /> },
      { name: 'KELOLA USER', path: '/dashboard/users', icon: <Users size={20} /> },
      { name: 'PROFIL SAYA', path: '/dashboard/profile', icon: <User size={20} /> },
    ]




  };

  const currentMenu = menuItems[user.role] || menuItems.user;

  return (
    <div className={`min-h-screen flex transition-colors duration-500 ${darkMode ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'} font-['Inter',sans-serif]`}>
      
      {/* Sidebar Overlay for Mobile */}
      <AnimatePresence>
        {isMobile && isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar - Re-styled for High-End Look */}
      <aside className={`transition-all duration-500 flex flex-col fixed h-full z-50 ${darkMode ? 'bg-slate-900 border-white/5' : 'bg-white border-slate-200 shadow-2xl shadow-slate-200/50'} border-r ${isSidebarOpen ? 'w-72' : 'w-0 lg:w-24'} ${!isSidebarOpen && isMobile ? '-translate-x-full' : 'translate-x-0'}`}>
        
        {/* Logo Section */}
        <Link href="/dashboard" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className={`h-24 flex items-center px-6 gap-4 border-b border-white/5 relative overflow-hidden group/logo ${!isSidebarOpen && !isMobile && 'justify-center px-0'}`}>
          <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0 z-10 group-hover/logo:scale-110 transition-transform shadow-lg shadow-blue-600/30">
            <img src={`/logo.png?v=${Date.now()}`} alt="Logo" className="w-full h-full object-contain" />
          </div>
          {(isSidebarOpen || isMobile) && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex flex-col leading-none z-10"
            >
               <span className="text-lg font-black tracking-tighter">PENGADUAN</span>
               <span className="text-[9px] font-bold text-blue-500 tracking-[0.2em] uppercase">MASYARAKAT</span>
            </motion.div>
          )}
          {/* Decorative Gradient in Sidebar Header */}
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-blue-600/10 rounded-full blur-3xl group-hover/logo:bg-blue-600/20 transition-colors"></div>
        </Link>

        {/* Navigation Menu */}
        <nav className="flex-1 py-10 px-4 space-y-2 overflow-y-auto custom-scrollbar">
          {currentMenu.map((item) => {
            const isActive = pathname === item.path;
            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center gap-4 px-4 py-4 rounded-2xl transition-all group relative ${
                  isActive 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
                  : 'text-slate-500 dark:text-slate-400 hover:bg-blue-600/5 hover:text-blue-600'
                } ${!isSidebarOpen && !isMobile && 'justify-center px-0'}`}
                title={!isSidebarOpen ? item.name : ''}
              >
                <span className={`shrink-0 transition-transform group-hover:scale-110 ${isActive ? 'text-white' : 'text-slate-400 dark:text-slate-500 group-hover:text-blue-600'}`}>
                  {item.icon}
                </span>
                {(isSidebarOpen || isMobile) && (
                  <span className="font-black text-[11px] uppercase tracking-widest">{item.name}</span>
                )}
                {isActive && (isSidebarOpen || isMobile) && (
                  <motion.div 
                    layoutId="sidebar-active"
                    className="absolute right-4 w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_10px_white]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer - User Profile */}
        <div className={`p-4 border-t border-white/5 bg-black/5 ${!isSidebarOpen && !isMobile && 'flex flex-col items-center'}`}>
           <Link href="/dashboard/profile" className="flex items-center gap-3 p-3 rounded-2xl hover:bg-blue-600/5 transition-all group">
              <div className="w-12 h-12 rounded-2xl bg-blue-600/10 border-2 border-blue-600/20 flex items-center justify-center overflow-hidden shrink-0 group-hover:border-blue-600 transition-all">
                {user.photo ? (
                  <img src={getFullUrl(user.photo)} className="w-full h-full object-cover" />
                ) : (
                  <span className="font-black text-blue-600 text-xl">{user.name.charAt(0)}</span>
                )}
              </div>
              {(isSidebarOpen || isMobile) && (
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-black truncate">{user.name}</p>
                  <p className="text-[10px] text-blue-500 font-bold uppercase tracking-widest">{user.role}</p>
                </div>
              )}
           </Link>

           <button 
             onClick={logout}
             className={`w-full flex items-center gap-4 mt-4 p-4 text-slate-500 hover:text-white hover:bg-rose-600 rounded-2xl transition-all ${!isSidebarOpen && !isMobile && 'justify-center px-0'}`}
           >
             <LogOut size={20} />
             {(isSidebarOpen || isMobile) && <span className="text-[11px] font-black uppercase tracking-widest">Logout</span>}
           </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col transition-all duration-500 ${isSidebarOpen ? 'lg:ml-72' : 'lg:ml-24'}`}>
        
        {/* Top Header Panel */}
        <header className={`h-24 sticky top-0 z-30 flex items-center justify-between px-6 md:px-10 transition-all duration-500 ${isScrolled ? (darkMode ? 'bg-slate-950/80' : 'bg-white/80') + ' backdrop-blur-xl border-b border-white/5 shadow-sm' : 'bg-transparent'}`}>
          
          <div className="flex items-center gap-4 md:gap-6">
             <button 
               onClick={() => setIsSidebarOpen(!isSidebarOpen)}
               className={`p-3 rounded-xl transition-all ${darkMode ? 'bg-white/5 text-white hover:bg-white/10' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
             >
                {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
             </button>
             <Link href="/dashboard" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="block group/title">
                <h2 className="text-xl md:text-2xl font-black tracking-tighter uppercase italic group-hover/title:text-blue-600 transition-colors">Laporan <span className="text-blue-600 hidden sm:inline">Masyarakat</span></h2>
                <div className="w-8 md:w-12 h-1 bg-yellow-400 rounded-full group-hover/title:w-full transition-all"></div>
             </Link>


          </div>

          <div className="flex items-center gap-2 md:gap-4">
             {/* Theme Toggle */}
             <button 
                onClick={toggleTheme}
                className={`w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-2xl transition-all ${darkMode ? 'bg-white/5 text-yellow-400 hover:bg-white/10' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                title="Ganti Tema"
             >
                {darkMode ? <Moon size={20} /> : <Sun size={20} />}
             </button>

             {/* Notification Center */}
             <div className="relative">
                <button 
                  onClick={() => setShowNotif(!showNotif)}
                  className={`w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-2xl transition-all ${showNotif ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' : (darkMode ? 'bg-white/5 text-slate-400' : 'bg-slate-100 text-slate-500')}`}
                >
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-rose-500 border-2 border-white dark:border-slate-900 rounded-full animate-pulse"></span>
                  )}
                </button>

                <AnimatePresence>
                  {showNotif && (
                    <motion.div 
                      initial={{ opacity: 0, y: 20, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 20, scale: 0.95 }}
                      className={`absolute right-0 mt-4 w-[calc(100vw-2rem)] sm:w-96 rounded-[2rem] border overflow-hidden shadow-2xl z-50 ${darkMode ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-200'}`}
                    >
                      <div className="p-6 border-b border-white/5 flex items-center justify-between bg-black/10">
                         <span className="font-black uppercase tracking-widest text-xs italic">Notifikasi Sistem</span>
                         <span className="text-[9px] bg-blue-600 text-white px-3 py-1 rounded-full font-black uppercase tracking-widest">{unreadCount} Baru</span>
                      </div>
                      <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                        {notifications.length === 0 ? (
                          <div className="p-16 text-center text-slate-500 flex flex-col items-center gap-4">
                             <Bell size={40} className="opacity-20" />
                             <p className="text-xs font-bold uppercase tracking-widest">Tidak ada pesan baru</p>
                          </div>
                        ) : (
                          notifications.map(n => (
                            <div key={n.id} onClick={() => markRead(n.id)} className={`p-5 border-b border-white/5 hover:bg-blue-600/5 cursor-pointer flex gap-4 transition-colors ${!n.is_read ? 'bg-blue-600/5' : ''}`}>
                               <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${!n.is_read ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : (darkMode ? 'bg-white/5 text-slate-500' : 'bg-slate-100 text-slate-400')}`}>
                                  <Bell size={16} />
                                </div>
                               <div className="flex-1 min-w-0">
                                  <p className="text-xs font-black uppercase tracking-tight mb-1">{n.title}</p>
                                  <p className={`text-xs leading-relaxed line-clamp-2 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{n.message}</p>
                                </div>
                            </div>
                          ))
                        )}
                      </div>
                      <div className="p-4 bg-black/5 text-center">
                         <button className="text-[10px] font-black uppercase tracking-widest text-blue-500 hover:text-blue-400">Lihat Semua Notifikasi</button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
             </div>

             {/* Top Navbar Profile Avatar */}
             <Link href="/dashboard/profile" className="flex items-center gap-3 pl-2 md:pl-4 border-l border-slate-200 dark:border-white/10 group">
                <div className="w-10 h-10 md:w-11 md:h-11 rounded-xl bg-blue-600/10 border-2 border-transparent group-hover:border-blue-600 transition-all overflow-hidden flex items-center justify-center shadow-inner">
                   {user.photo ? (
                      <img src={getFullUrl(user.photo)} className="w-full h-full object-cover" />
                   ) : (
                      <User size={20} className="text-blue-600" />
                   )}
                </div>
                <div className="hidden sm:block text-right">
                   <p className="text-[11px] font-black uppercase tracking-tight leading-none mb-1">{user.name.split(' ')[0]}</p>
                   <div className="flex items-center justify-end gap-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                      <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Online</span>
                   </div>
                </div>
             </Link>
          </div>
        </header>

        {/* Global Page Content Container */}
        <main className="p-4 md:p-8 lg:p-12 min-h-[calc(100vh-96px)] relative">
          {/* Animated Background Decor */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[120px] pointer-events-none -z-10"></div>
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-600/5 rounded-full blur-[100px] pointer-events-none -z-10"></div>
          
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
