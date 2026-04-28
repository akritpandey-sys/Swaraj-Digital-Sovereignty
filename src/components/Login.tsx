import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { signInWithGoogle, auth } from '../services/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { Shield, Zap, Globe, Lock, Mail, ChevronRight, User, ArrowLeft } from 'lucide-react';

export default function Login({ onBack }: { onBack: () => void }) {
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      setError('Invalid admin credentials.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-bg relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-brand-neon/20 blur-[120px] rounded-full animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-brand-purple/20 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />

      <button 
        onClick={onBack}
        className="absolute top-8 left-8 p-4 bg-white/5 border border-white/10 rounded-2xl text-white/40 hover:text-white transition-all flex items-center gap-3 text-[10px] uppercase font-black tracking-widest z-20 group"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Matrix
      </button>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass p-8 rounded-[2.5rem] w-full max-w-md relative z-10 border-white/20 shadow-2xl"
      >
        <div className="text-center mb-10">
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 5 }}
            className="inline-flex items-center justify-center w-20 h-20 bg-white/5 rounded-2xl border border-white/10 mb-6 shadow-[0_0_40px_rgba(0,209,255,0.1)]"
          >
            <Zap className="text-brand-neon" size={40} />
          </motion.div>
          <h1 className="text-4xl font-extrabold tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white to-white/40">SWARAJ</h1>
          <p className="text-white/40 text-[10px] mt-2 uppercase tracking-[0.4em] font-bold">Intelligence & Sovereignty</p>
        </div>

        <AnimatePresence mode="wait">
          {!isAdminMode ? (
            <motion.div
              key="user-login"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-4"
            >
              <button 
                onClick={signInWithGoogle}
                className="w-full flex items-center justify-center gap-3 bg-white text-black py-4 rounded-2xl font-bold hover:shadow-[0_0_30px_rgba(255,255,255,0.2)] transition-all active:scale-95 text-lg"
              >
                <Globe size={22} />
                Continue with Google
              </button>
              
              <button className="w-full flex items-center justify-center gap-3 bg-white/5 border border-white/10 py-4 rounded-2xl font-semibold hover:bg-white/10 transition-all text-white/60">
                <Mail size={20} />
                Email Login
              </button>

              <div className="pt-6 border-t border-white/5 mt-6">
                <button 
                  onClick={() => setIsAdminMode(true)}
                  className="w-full text-center text-[10px] uppercase font-bold tracking-widest text-white/20 hover:text-brand-neon transition-colors flex items-center justify-center gap-2"
                >
                  <Lock size={12} /> Admin Login Panel
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.form
              key="admin-login"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              onSubmit={handleAdminLogin}
              className="space-y-5"
            >
              <div className="flex items-center gap-2 mb-6 text-brand-neon">
                <Shield size={18} />
                <span className="text-xs font-bold uppercase tracking-widest">Admin Authorization</span>
              </div>

              <div className="space-y-1">
                 <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-brand-neon transition-colors" size={18} />
                    <input 
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="Admin Email"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 py-4 focus:outline-none focus:border-brand-neon/50 transition-all placeholder:text-white/20"
                    />
                 </div>
              </div>

              <div className="space-y-1">
                 <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-brand-neon transition-colors" size={18} />
                    <input 
                      type="password"
                      required
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="Security Credentials"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 py-4 focus:outline-none focus:border-brand-neon/50 transition-all placeholder:text-white/20"
                    />
                 </div>
              </div>

              {error && <p className="text-red-400 text-[10px] uppercase font-bold text-center tracking-wider">{error}</p>}

              <button 
                type="submit"
                className="w-full flex items-center justify-center gap-3 bg-brand-neon text-black py-4 rounded-2xl font-bold hover:shadow-[0_0_30px_rgba(0,209,255,0.3)] transition-all active:scale-95 text-lg"
              >
                Access Command
                <ChevronRight size={20} />
              </button>

              <button 
                type="button"
                onClick={() => setIsAdminMode(false)}
                className="w-full text-center text-[10px] uppercase font-bold tracking-widest text-white/20 hover:text-white transition-colors"
              >
                Back to User Access
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        <div className="mt-10 flex items-center gap-4 text-white/10">
          <div className="flex-1 h-px bg-white/10" />
          <span className="text-[10px] uppercase font-bold tracking-[0.2em]">0690 Secured</span>
          <div className="flex-1 h-px bg-white/10" />
        </div>
      </motion.div>

      {/* Floating Grid Background */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-[0.03]" 
           style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '80px 80px' }} />
    </div>
  );
}
