'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, Mail, Lock, ArrowRight, ArrowLeft, Loader2, Moon, Sun, CheckCircle2, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { GoogleLogin } from '@react-oauth/google';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('login'); // 'login' or 'otp'
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [debugOtp, setDebugOtp] = useState('');
  const { login, verifyOtp, googleLogin, error, setError, user } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const router = useRouter();

  const handleGoogleSuccess = async (credentialResponse) => {
    setIsSubmitting(true);
    try {
      const res = await googleLogin(credentialResponse.credential);
      if (res?.requiresOtp) {
        setEmail(res.data.email);
        setStep('otp');
        if (res.debugOtp) {
          setDebugOtp(res.debugOtp);
        }
      } else if (res) {
        router.push('/dashboard');
      }
    } catch (err) {
      console.error("Google Login Error:", err);
    }
    setIsSubmitting(false);
  };

  // If already logged in, go to dashboard
  useEffect(() => {
    if (user) {
      router.push('/dashboard');
    }
  }, [user, router]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await login(email, password);
      if (res.requiresOtp) {
        setStep('otp');
        if (res.debugOtp) {
          setDebugOtp(res.debugOtp);
        }
      }
    } catch (err) {
      console.error("Login Error:", err);
    }
    setIsSubmitting(false);
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await verifyOtp(email, otp);
      if (res) {
        router.push('/dashboard');
      }
    } catch (err) {
      console.error("OTP Error:", err);
    }
    setIsSubmitting(false);
  };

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

      <div className="flex-1 flex items-center justify-center p-6 pb-20">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`w-full max-w-md p-6 md:p-10 rounded-[1.5rem] md:rounded-[2.5rem] border transition-all ${darkMode ? 'bg-white/5 border-white/5 shadow-2xl' : 'bg-white border-slate-100 shadow-2xl shadow-slate-200/50'}`}
        >
          <AnimatePresence mode="wait">
            {step === 'login' ? (
              <motion.div
                key="login-step"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
              >
                <div className="mb-10 text-center">
                  <h1 className="text-3xl font-black tracking-tight mb-2 uppercase italic">Selamat Datang</h1>
                  <p className={`text-sm font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Masuk untuk menyampaikan aspirasi Anda</p>
                </div>

                {error && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-rose-500/10 border border-rose-500/20 text-rose-500 p-4 rounded-2xl text-xs font-bold mb-8 flex items-center gap-3"
                  >
                    <AlertCircle size={18} className="shrink-0" />
                    {error}
                  </motion.div>
                )}

                <form onSubmit={handleLogin} className="space-y-6">
                  <div className="space-y-2">
                    <label className={`text-[10px] font-black uppercase tracking-widest ml-1 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>Alamat Email</label>
                    <div className="relative group">
                      <Mail className={`absolute left-5 top-1/2 -translate-y-1/2 transition-colors ${darkMode ? 'text-slate-600 group-focus-within:text-blue-400' : 'text-slate-400 group-focus-within:text-blue-600'}`} size={20} />
                      <input
                        type="email"
                        className={`w-full pl-14 pr-6 py-4 rounded-2xl outline-none transition-all font-bold text-sm border ${darkMode ? 'bg-white/5 border-white/5 focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5' : 'bg-slate-50 border-slate-100 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/5'}`}
                        placeholder="EMAIL ANDA"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className={`text-[10px] font-black uppercase tracking-widest ml-1 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>Kata Sandi</label>
                    <div className="relative group">
                      <Lock className={`absolute left-5 top-1/2 -translate-y-1/2 transition-colors ${darkMode ? 'text-slate-600 group-focus-within:text-blue-400' : 'text-slate-400 group-focus-within:text-blue-600'}`} size={20} />
                      <input
                        type={showPassword ? "text" : "password"}
                        className={`w-full pl-14 pr-14 py-4 rounded-2xl outline-none transition-all font-bold text-sm border ${darkMode ? 'bg-white/5 border-white/5 focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5' : 'bg-slate-50 border-slate-100 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/5'}`}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className={`absolute right-5 top-1/2 -translate-y-1/2 transition-colors ${darkMode ? 'text-slate-600 hover:text-blue-400' : 'text-slate-400 hover:text-blue-600'}`}
                      >
                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-4 px-6 rounded-2xl transition-all shadow-xl shadow-blue-600/20 active:scale-[0.98] flex items-center justify-center gap-3 group uppercase italic tracking-tighter text-lg"
                  >
                    {isSubmitting ? <Loader2 className="animate-spin" /> : <>MASUK PANEL <ArrowRight size={20} /></>}
                  </button>

                  <div className="flex items-center gap-4 my-6">
                    <div className={`h-[1px] flex-1 ${darkMode ? 'bg-white/10' : 'bg-slate-200'}`}></div>
                    <span className={`text-[10px] font-black uppercase tracking-widest ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>ATAU MASUK DENGAN</span>
                    <div className={`h-[1px] flex-1 ${darkMode ? 'bg-white/10' : 'bg-slate-200'}`}></div>
                  </div>

                  <div className="flex justify-center">
                    <GoogleLogin
                      onSuccess={handleGoogleSuccess}
                      onError={() => setError('Login dengan Google gagal.')}
                      shape="pill"
                      theme={darkMode ? "filled_black" : "outline"}
                      text="continue_with"
                      size="large"
                    />
                  </div>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="otp-step"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <div className="mb-10 text-center">
                  <div className="w-20 h-20 bg-blue-600/10 text-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-6 border-2 border-blue-600/20 shadow-lg shadow-blue-600/10">
                    <CheckCircle2 size={40} />
                  </div>
                  <h1 className="text-3xl font-black tracking-tight mb-2 uppercase italic">Verifikasi</h1>
                  <p className={`text-sm font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    Kode OTP telah dikirim ke <br /> <span className="text-blue-600 font-black">{email}</span>
                  </p>
                </div>

                {error && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-rose-500/10 border border-rose-500/20 text-rose-500 p-4 rounded-2xl text-xs font-bold mb-8 flex items-center gap-3"
                  >
                    <AlertCircle size={18} className="shrink-0" />
                    {error}
                  </motion.div>
                )}

                <form onSubmit={handleVerifyOtp} className="space-y-8">
                  <div className="space-y-4">
                    <div className="flex justify-center">
                      <input
                        type="text"
                        maxLength="4"
                        className={`w-full max-w-[280px] tracking-[1em] text-center text-3xl font-black py-6 rounded-3xl outline-none transition-all border ${darkMode ? 'bg-white/5 border-white/5 focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5' : 'bg-slate-50 border-slate-100 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/5'}`}
                        placeholder="····"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        required
                        autoFocus
                      />
                    </div>
                    <p className="text-center text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Masukkan 4 Digit Kode</p>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-4 px-6 rounded-2xl transition-all shadow-xl shadow-blue-600/20 active:scale-[0.98] flex items-center justify-center gap-3 group uppercase italic tracking-tighter text-lg"
                  >
                    {isSubmitting ? <Loader2 className="animate-spin" /> : <>VERIFIKASI AKUN <ArrowRight size={20} /></>}
                  </button>

                  <button 
                    type="button"
                    onClick={() => {
                      setStep('login');
                      setError(null);
                    }}
                    className="w-full text-center text-[10px] font-black text-slate-500 hover:text-blue-600 transition-colors uppercase tracking-widest"
                  >
                    Bukan Anda? Gunakan Email Lain
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-10 text-center">
            <p className={`text-sm font-medium ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
              Belum punya akun?{' '}
              <Link href="/register" className="text-blue-600 hover:text-blue-700 font-black ml-1 uppercase tracking-tighter">Daftar Akun</Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
