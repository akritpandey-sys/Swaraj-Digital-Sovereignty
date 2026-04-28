import React from 'react';
import { motion } from 'framer-motion';
import { LogOut, User, Shield, Briefcase, Zap, Globe, Home, Search, PlusCircle, MessageSquare, BarChart3, Brain, Settings as SettingsIcon } from 'lucide-react';
import { auth } from '../services/firebase';
import { UserProfile } from '../types';
import NotificationCenter from './NotificationCenter';
import { cn } from '../lib/utils';

export function Layout({ children, profile, activeTab, onTabChange }: { 
  children: React.ReactNode; 
  profile: UserProfile; 
  activeTab: string; 
  onTabChange: (tab: any) => void;
}) {
  const handleLogout = () => auth.signOut();

  const navItems = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'discover', icon: Search, label: 'Discover' },
    { id: 'emit', icon: PlusCircle, label: 'Emit', isAction: true },
    { id: 'channels', icon: MessageSquare, label: 'Channels' },
    { id: 'profile', icon: User, label: 'Profile' }
  ];

  return (
    <div className="min-h-screen bg-brand-bg text-white selection:bg-brand-neon/30 pb-32">
      {/* Dynamic Background Elements */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-brand-neon/5 blur-[150px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-brand-purple/5 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <nav className="glass sticky top-0 z-[100] border-b border-white/5 backdrop-blur-3xl px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between h-12">
          <div className="flex items-center gap-4 group cursor-pointer" onClick={() => onTabChange('home')}>
            <div className="w-10 h-10 bg-brand-neon/10 border border-brand-neon/30 rounded-xl flex items-center justify-center text-brand-neon shadow-[0_0_20px_rgba(0,209,255,0.1)] group-hover:scale-110 transition-transform">
              <Zap size={22} fill="currentColor" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tighter leading-none">SWARAJ</h1>
              <p className="text-[8px] uppercase tracking-[0.5em] font-black text-white/20 mt-1">Intelligence Matrix</p>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-10">
             {[
               { id: 'missions', icon: BarChart3, label: 'Mission Control' },
               { id: 'assistant', icon: Brain, label: 'Neural Core' }
             ].map(item => (
               <button 
                 key={item.id} 
                 onClick={() => onTabChange(item.id)}
                 className={cn(
                   "text-[10px] uppercase font-black tracking-[0.3em] transition-all flex items-center gap-3",
                   activeTab === item.id ? "text-brand-neon" : "text-white/30 hover:text-white"
                 )}
               >
                 <item.icon size={14} />
                 {item.label}
               </button>
             ))}
          </div>

          <div className="flex items-center gap-5">
            <NotificationCenter userId={profile.uid} />
            <div className="h-8 w-px bg-white/10 mx-1 hidden sm:block" />
            <div className="flex items-center gap-4 py-1.5 px-2 bg-white/5 rounded-2xl border border-white/10 hover:border-white/20 transition-all">
              <div className="text-right hidden sm:block pl-3">
                <p className="text-[10px] font-black leading-none uppercase tracking-tighter">{profile.name || profile.email.split('@')[0]}</p>
                <p className="text-[8px] uppercase font-bold tracking-[0.2em] text-brand-neon mt-1 opacity-60">System {profile.role}</p>
              </div>
              <div className="w-9 h-9 bg-brand-neon/20 border border-brand-neon/30 rounded-xl flex items-center justify-center text-brand-neon shadow-inner overflow-hidden">
                {profile.profilePic ? (
                  <img src={profile.profilePic} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  profile.role === 'admin' ? <Shield size={18} /> : 
                  profile.role === 'client' ? <User size={18} /> : <Briefcase size={18} />
                )}
              </div>
              <button 
                onClick={() => onTabChange('settings')}
                className={cn(
                  "p-2 rounded-xl transition-all group",
                  activeTab === 'settings' ? "bg-brand-neon text-black" : "text-white/20 hover:text-white"
                )}
                title="System Params"
              >
                <SettingsIcon size={18} className="group-hover:rotate-90 transition-transform" />
              </button>
              <button 
                onClick={handleLogout}
                className="p-2 text-white/20 hover:text-red-400 transition-colors group"
                title="Logout System"
              >
                <LogOut size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12 relative z-10 min-h-[calc(100vh-240px)]">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
        >
          {children}
        </motion.div>
      </main>

      {/* Bottom Navigation for Mobile/General UI */}
      <div className="fixed bottom-0 left-0 right-0 z-[100] p-6 lg:p-10 pointer-events-none">
        <div className="max-w-2xl mx-auto w-full pointer-events-auto">
          <div className="glass rounded-[3rem] border-white/20 shadow-[0_20px_100px_rgba(0,0,0,1)] overflow-hidden">
            <div className="flex items-center justify-around h-24 px-8 bg-black/40 backdrop-blur-2xl">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={cn(
                    "relative flex flex-col items-center justify-center gap-2 transition-all p-4 rounded-2xl",
                    activeTab === item.id ? "text-brand-neon scale-110" : "text-white/30 hover:text-white"
                  )}
                >
                  {activeTab === item.id && (
                    <motion.div layoutId="nav-bg" className="absolute inset-0 bg-white/5 rounded-2xl -z-10" />
                  )}
                  {item.isAction ? (
                    <div className="relative group">
                      <div className="absolute inset-[-4px] bg-brand-neon/30 blur-xl opacity-0 group-hover:opacity-100 transition-opacity animate-pulse" />
                      <div className="w-16 h-16 bg-brand-neon text-black rounded-2xl flex items-center justify-center -mt-12 shadow-[0_-10px_40px_rgba(0,209,255,0.6)] hover:scale-110 active:scale-95 active:shadow-none transition-all border-4 border-brand-bg relative z-10">
                        <item.icon size={28} />
                      </div>
                    </div>
                  ) : (
                    <>
                      <item.icon size={24} />
                      <span className="text-[8px] font-black uppercase tracking-widest">{item.label}</span>
                    </>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <footer className="py-16 border-t border-white/5 relative z-10 bg-black/20 backdrop-blur-md overflow-hidden">
        <div className="absolute inset-0 bg-brand-neon/2 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-12 relative z-10">
           <div className="flex items-center gap-8">
              <div className="flex items-center gap-3">
                 <Shield size={16} className="text-brand-neon" /> 
                 <span className="text-[10px] uppercase font-black tracking-[0.3em] text-white/30">System v0690.4</span>
              </div>
              <div className="w-px h-6 bg-white/10" />
              <p className="text-[10px] uppercase font-black tracking-[0.3em] text-white/20">Operational Sovereignty Enabled</p>
           </div>
           
           <div className="flex items-center gap-6">
              <Globe size={20} className="text-white/10" />
              <Activity size={20} className="text-white/10" />
              <Zap size={20} className="text-white/10" />
           </div>

           <div className="text-[9px] font-mono text-white/20 tracking-[0.5em] uppercase text-center md:text-right">
              &copy; 2026 SWARAJ INTEL ARCHITECTURE &bull; ALL RIGHTS CONSTRUCTED
           </div>
        </div>
      </footer>
    </div>
  );
}

const Activity = ({ className, size = 18 }: any) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
);
