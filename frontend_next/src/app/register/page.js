'use client';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, Mail, Lock, User, ArrowRight, ArrowLeft, Loader2, Moon, Sun, Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { register, error } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const success = await register(formData.name, formData.email, formData.password);
      if (success) {
        router.push('/login');
      }
    } catch (err) { }
    setIsSubmitting(false);
  };

  const inputs = [
    { name: 'name', label: 'Nama Lengkap', type: 'text', icon: <User size={20} />, placeholder: 'John Doe' },
    { name: 'email', label: 'Alamat Email', type: 'email', icon: <Mail size={20} />, placeholder: 'name@company.com' },
    { name: 'password', label: 'Kata Sandi', type: 'password', icon: <Lock size={20} />, placeholder: '••••••••' },
  ];

  return (
    <div className={`min-h-screen transition-colors duration-500 ${darkMode ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'} flex flex-col font-['Inter',sans-serif]`}>
      <nav className="px-6 py-6 md:p-10 flex items-center justify-between max-w-7xl mx-auto w-full">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="bg-blue-700 p-2 rounded-lg md:rounded-xl text-white shadow-lg transition-transform group-hover:scale-110">
            <ShieldCheck size={20} className="md:w-6 md:h-6" />
          </div>
          <div className="flex flex-col">
            <span className={`text-lg md:text-xl font-black tracking-tighter leading-none ${darkMode ? 'text-white' : 'text-slate-900'}`}>PENGADUAN</span>
            <span className={`text-[8px] md:text-[9px] font-bold tracking-widest uppercase ${darkMode ? 'text-blue-400' : 'text-blue-700'}`}>MASYARAKAT</span>
          </div>
        </Link>

        <div className="flex items-center gap-4 md:gap-6">
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-lg md:rounded-xl transition-all ${darkMode ? 'bg-white/5 text-yellow-400 hover:bg-white/10' : 'bg-white text-slate-600 hover:bg-slate-100 shadow-sm'}`}
          >
            {darkMode ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <Link href="/" className={`flex items-center gap-2 text-xs md:text-sm font-bold transition-colors ${darkMode ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-blue-700'}`}>
            <ArrowLeft className="w-4 h-4 md:w-[18px] md:h-[18px]" />
            <span className="hidden sm:inline">Kembali</span>
          </Link>
        </div>
      </nav>

      <div className="flex-1 flex items-center justify-center p-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`w-full max-w-md p-6 md:p-10 rounded-[1.5rem] md:rounded-[2.5rem] border transition-all ${darkMode ? 'bg-white/5 border-white/5 shadow-2xl' : 'bg-white border-slate-100 shadow-2xl shadow-slate-200/50'}`}
        >
          <div className="mb-10 text-center">
            <h1 className="text-3xl font-black tracking-tight mb-2 uppercase italic">Daftar Akun</h1>
            <p className={`text-sm font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Lengkapi data diri untuk mulai melapor</p>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-xl text-sm font-bold mb-8 flex items-center gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {inputs.map((input) => (
              <div key={input.name} className="space-y-2">
                <label className={`text-[10px] font-black uppercase tracking-widest ml-1 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>{input.label}</label>
                <div className="relative group">
                  <span className={`absolute left-5 top-1/2 -translate-y-1/2 transition-colors ${darkMode ? 'text-slate-600 group-focus-within:text-blue-400' : 'text-slate-400 group-focus-within:text-blue-600'}`}>
                    {input.icon}
                  </span>
                  <input
                    type={input.name === 'password' ? (showPassword ? 'text' : 'password') : input.type}
                    className={`w-full pl-14 ${input.name === 'password' ? 'pr-14' : 'pr-6'} py-3.5 rounded-2xl outline-none transition-all font-medium border ${darkMode ? 'bg-white/5 border-white/5 focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5' : 'bg-slate-50 border-slate-100 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/5'}`}
                    placeholder={input.placeholder}
                    value={formData[input.name]}
                    onChange={(e) => setFormData({ ...formData, [input.name]: e.target.value })}
                    required
                  />
                  {input.name === 'password' && (
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className={`absolute right-5 top-1/2 -translate-y-1/2 transition-colors ${darkMode ? 'text-slate-600 hover:text-blue-400' : 'text-slate-400 hover:text-blue-600'}`}
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  )}
                </div>
              </div>
            ))}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-4 px-6 rounded-2xl transition-all shadow-xl shadow-blue-600/20 active:scale-[0.98] flex items-center justify-center gap-3 group mt-4"
            >
              {isSubmitting ? (
                <Loader2 size={22} className="animate-spin" />
              ) : (
                <>
                  BUAT AKUN SEKARANG
                  <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-10 text-center">
            <p className={`text-sm font-medium ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
              Sudah punya akun?{' '}
              <Link href="/login" className="text-blue-600 hover:text-blue-700 font-bold ml-1">login</Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}



