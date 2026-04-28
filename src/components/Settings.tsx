import React from 'react';
import { motion } from 'framer-motion';
import { 
  Settings as SettingsIcon, Shield, Bell, Eye, Lock, 
  Database, Cpu, Share2, Globe, LogOut, ChevronRight
} from 'lucide-react';
import { cn } from '../lib/utils';
import { UserProfile } from '../types';

export default function Settings({ profile }: { profile: UserProfile }) {
  const sections = [
    {
      title: 'Neural Privacy',
      icon: <Shield size={20} className="text-brand-neon" />,
      items: [
        { label: 'Data Sovereignty Protocol', desc: 'Control your neural footprint decryption keys', toggle: true },
        { label: 'Stealth Archive Mode', desc: 'Omit signals from public indexing', toggle: true },
        { label: 'Biometric Handshake', desc: 'Enforce 2FA for all matrix emissions', toggle: false },
      ]
    },
    {
      title: 'Transmission',
      icon: <Bell size={20} className="text-brand-purple" />,
      items: [
        { label: 'Signal Resonace', desc: 'Mobile push for incoming intelligence', toggle: true },
        { label: 'Sync Digest', desc: 'Email summary of global matrix activity', toggle: true },
      ]
    },
    {
      title: 'System Interface',
      icon: <Cpu size={20} className="text-orange-400" />,
      items: [
        { label: 'Display Resolution', desc: 'Ultra-high precision UI vectors', value: '4K Optimized' },
        { label: 'Neural Assistant Voice', desc: 'Synthetic double resonance profile', value: 'Architect' },
      ]
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-20">
       <div className="flex items-center gap-6 pb-8 border-b border-white/5">
          <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-white/40 shadow-2xl">
             <SettingsIcon size={32} />
          </div>
          <div>
             <h2 className="text-5xl font-black tracking-tighter uppercase">System Params</h2>
             <p className="text-white/20 text-xs italic font-black uppercase tracking-[0.4em] mt-2">Matrix Configuration &bull; OS Level {profile.role}</p>
          </div>
       </div>

       <div className="grid gap-12">
          {sections.map((section, idx) => (
            <motion.div 
              key={section.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="space-y-6"
            >
               <div className="flex items-center gap-4 pl-4">
                  {section.icon}
                  <h3 className="text-xl font-black uppercase tracking-widest">{section.title}</h3>
               </div>
               <div className="glass rounded-[3.5rem] border-white/5 overflow-hidden">
                  {section.items.map((item, i) => (
                    <div key={item.label} className={cn(
                      "p-8 flex items-center justify-between hover:bg-white/5 transition-colors border-b border-white/5 last:border-0",
                      i % 2 === 0 ? "bg-white/[0.02]" : "bg-transparent"
                    )}>
                       <div className="space-y-1">
                          <p className="text-sm font-black uppercase tracking-tight">{item.label}</p>
                          <p className="text-[10px] text-white/20 font-black uppercase tracking-widest italic">{item.desc}</p>
                       </div>
                       {item.toggle !== undefined ? (
                         <div className={cn(
                           "w-12 h-6 rounded-full relative transition-colors cursor-pointer",
                           item.toggle ? "bg-brand-neon" : "bg-white/10"
                         )}>
                            <div className={cn(
                              "absolute top-1 w-4 h-4 rounded-full bg-white transition-all",
                              item.toggle ? "left-7 shadow-[0_0_10px_rgba(255,255,255,0.8)]" : "left-1 opacity-20"
                            )} />
                         </div>
                       ) : (
                         <div className="flex items-center gap-3 text-white/40">
                            <span className="text-[10px] font-black uppercase tracking-widest">{item.value}</span>
                            <ChevronRight size={14} />
                         </div>
                       )}
                    </div>
                  ))}
               </div>
            </motion.div>
          ))}
       </div>

       <div className="pt-12 flex justify-between items-center px-4">
          <button className="flex items-center gap-4 text-white/20 hover:text-red-400 transition-colors uppercase text-[10px] font-black tracking-widest group">
             <div className="p-3 bg-red-400/5 rounded-xl border border-red-400/10 group-hover:bg-red-400/20 transition-all">
                <LogOut size={18} />
             </div>
             Terminate Current Session
          </button>
          
          <div className="text-right">
             <p className="text-[8px] font-black uppercase text-white/10 tracking-[0.5em] mb-2">Version Alpha 1.0.42</p>
             <p className="text-[10px] font-black uppercase text-brand-neon tracking-widest bg-brand-neon/5 px-4 py-2 rounded-xl border border-brand-neon/10 shadow-[0_0_20px_rgba(0,209,255,0.1)]">SWARAJ Matrix Connection Secure</p>
          </div>
       </div>
    </div>
  );
}
