import React from 'react';
import { motion } from 'framer-motion';
import { Briefcase, Rocket, ChevronRight } from 'lucide-react';
import { UserRole } from '../types';

export default function RoleSelection({ onSelect }: { onSelect: (role: UserRole) => void }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-bg relative px-6">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,209,255,0.05),transparent)] pointer-events-none" />
      
      <div className="max-w-4xl w-full">
        <header className="text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-bold tracking-tight mb-4"
          >
            Define Your Path
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-white/40"
          >
            Choose how you want to interact with the Swaraj ecosystem.
          </motion.p>
        </header>

        <div className="grid md:grid-cols-2 gap-8">
          <motion.button
            whileHover={{ scale: 1.02, translateY: -5 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelect('client')}
            className="glass p-10 rounded-[2.5rem] text-left group overflow-hidden relative cursor-pointer"
          >
            <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
              <Rocket size={120} />
            </div>
            <div className="w-16 h-16 bg-brand-neon/20 rounded-2xl flex items-center justify-center mb-8 border border-brand-neon/30 neon-glow">
              <Rocket className="text-brand-neon" size={32} />
            </div>
            <h3 className="text-2xl font-bold mb-3">I want to give a project</h3>
            <p className="text-white/40 text-sm leading-relaxed mb-8">
              Hire the world's best AI agents and developers for your next big idea.
            </p>
            <div className="inline-flex items-center gap-2 text-brand-neon font-bold text-sm uppercase tracking-wider group-hover:translate-x-2 transition-transform">
              Client Mode <ChevronRight size={16} />
            </div>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02, translateY: -5 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelect('worker')}
            className="glass p-10 rounded-[2.5rem] text-left group overflow-hidden relative cursor-pointer"
          >
            <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
              <Briefcase size={120} />
            </div>
            <div className="w-16 h-16 bg-brand-purple/20 rounded-2xl flex items-center justify-center mb-8 border border-brand-purple/30 neon-glow-purple">
              <Briefcase className="text-brand-purple" size={32} />
            </div>
            <h3 className="text-2xl font-bold mb-3">I want a job / work</h3>
            <p className="text-white/40 text-sm leading-relaxed mb-8">
              Contribute your skills to cutting-edge projects and earn rewards.
            </p>
            <div className="inline-flex items-center gap-2 text-brand-purple font-bold text-sm uppercase tracking-wider group-hover:translate-x-2 transition-transform">
              Worker Mode <ChevronRight size={16} />
            </div>
          </motion.button>
        </div>
      </div>
    </div>
  );
}
