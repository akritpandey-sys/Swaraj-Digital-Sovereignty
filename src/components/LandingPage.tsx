import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Zap, Shield, Globe, Cpu, ArrowRight, Layers, 
  MessageSquare, BarChart3, Users, Sparkles, ChevronRight,
  MousePointer2, Menu, X
} from 'lucide-react';
import { cn } from '../lib/utils';

export default function LandingPage({ onEnter }: { onEnter: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <div className="bg-[#0B0F1A] text-white min-h-screen font-sans selection:bg-brand-neon selection:text-black overflow-x-hidden">
      {/* Custom Cursor Glow */}
      <div 
        className="fixed w-[600px] h-[600px] bg-brand-neon/5 rounded-full blur-[120px] pointer-events-none z-0 transition-transform duration-300 ease-out"
        style={{ 
          transform: `translate(${mousePos.x - 300}px, ${mousePos.y - 300}px)`,
        }}
      />

      {/* Navbar */}
      <nav className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500 border-b",
        scrolled ? "bg-[#0B0F1A]/80 backdrop-blur-xl py-4 border-white/5" : "bg-transparent py-8 border-transparent"
      )}>
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-2 group cursor-pointer">
            <div className="w-10 h-10 bg-brand-neon rounded-xl flex items-center justify-center text-black shadow-[0_0_20px_rgba(0,209,255,0.5)] group-hover:rotate-12 transition-transform">
              <Shield size={22} fill="currentColor" />
            </div>
            <span className="text-2xl font-black tracking-tighter uppercase italic">Swaraj</span>
          </div>

          <div className="hidden lg:flex items-center gap-10">
            {['Home', 'Platform', 'AI Systems', 'Opportunities', 'About'].map(item => (
              <a key={item} href={`#${item.toLowerCase().replace(' ', '-')}`} className="text-[10px] font-black uppercase tracking-[0.25em] text-white/40 hover:text-brand-neon transition-colors">
                {item}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-6">
            <button className="text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-white transition-colors" onClick={onEnter}>Login</button>
            <button 
              onClick={onEnter}
              className="px-8 py-4 bg-brand-neon text-black rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-[0_0_30px_rgba(0,209,255,0.3)] hover:shadow-[0_0_50px_rgba(0,209,255,0.6)] hover:scale-105 active:scale-95 transition-all"
            >
              Enter the Network
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center pt-20 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.05),transparent_50%)]" />
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#ffffff 0.5px, transparent 0.5px)', backgroundSize: '40px 40px' }} />
        
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-20 items-center relative z-10 w-full">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-12"
          >
            <div className="space-y-6">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-3 px-4 py-2 bg-brand-neon/10 border border-brand-neon/20 rounded-full text-[10px] font-black uppercase tracking-widest text-brand-neon"
              >
                <Sparkles size={14} fill="currentColor" /> Neural Network Online
              </motion.div>
              <h1 className="text-7xl md:text-8xl font-black tracking-tighter leading-[0.9] uppercase italic">
                Own Your <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-neon via-brand-purple to-brand-neon bg-[length:200%_auto] animate-gradient">Digital Future</span>
              </h1>
              <p className="text-xl text-white/40 max-w-lg font-medium leading-relaxed italic">
                Build AI-powered systems, grow your identity, and generate income in a sovereign digital network.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-6">
              <button 
                onClick={onEnter}
                className="w-full sm:w-auto px-10 py-6 bg-brand-neon text-black rounded-3xl text-sm font-black uppercase tracking-widest flex items-center justify-center gap-4 group hover:shadow-[0_0_50px_rgba(0,209,255,0.4)] transition-all"
              >
                Start Your Sovereign Journey <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
              </button>
              <button className="w-full sm:w-auto px-10 py-6 bg-white/5 border border-white/10 rounded-3xl text-sm font-black uppercase tracking-widest hover:bg-white/10 transition-all">
                Explore Platform
              </button>
            </div>
          </motion.div>

          <div className="relative aspect-square flex items-center justify-center">
            {/* The Orb */}
            <motion.div 
              animate={{ 
                scale: [1, 1.05, 1],
                rotate: [0, 360],
              }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="w-full h-full max-w-md max-h-md relative"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-brand-neon/40 to-brand-purple/40 rounded-full blur-[80px] animate-pulse" />
              <div className="absolute inset-4 border border-white/10 rounded-full" />
              <div className="absolute inset-12 border border-brand-neon/20 rounded-full animate-[spin_10s_linear_infinite]" />
              <div className="absolute inset-24 border border-brand-purple/20 rounded-full animate-[spin_15s_linear_infinite_reverse]" />
              
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-48 h-48 bg-gradient-to-tr from-brand-neon via-white to-brand-purple rounded-full shadow-[0_0_100px_rgba(0,209,255,0.5)] flex items-center justify-center overflow-hidden">
                   <div className="absolute inset-0 bg-black/20 backdrop-blur-2xl" />
                   <Shield size={80} className="text-white relative z-10 drop-shadow-[0_0_20px_rgba(255,255,255,0.8)]" />
                </div>
              </div>
            </motion.div>

            {/* Floating Stats */}
            <motion.div 
              animate={{ y: [0, -20, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="absolute top-0 right-0 glass p-6 rounded-3xl border-white/10 shadow-2xl"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-brand-neon/10 rounded-xl flex items-center justify-center text-brand-neon">
                  <BarChart3 size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-white/20 uppercase tracking-widest">Global Sync</p>
                  <p className="text-lg font-mono font-black">94.2%</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Core Features Cards */}
      <section className="py-40 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-20 space-y-4">
            <p className="text-[10px] font-black uppercase tracking-[0.5em] text-brand-neon">System Components</p>
            <h2 className="text-5xl font-black uppercase tracking-tighter">Core Intelligence Architecture</h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: <Cpu />, title: "AI Systems", desc: "Build intelligent income engines through personalized LLM pipelines.", color: "brand-neon" },
              { icon: <Globe />, title: "Signal Network", desc: "Share ideas and amplify reach across a sovereign, uncensorable grid.", color: "brand-purple" },
              { icon: <BarChart3 />, title: "Mission Control", desc: "Track goals and personal growth with real-time neural visualization.", color: "orange-400" },
              { icon: <Zap />, title: "Opportunity Engine", desc: "Discover real earning pathways tailored to your digital DNA.", color: "green-400" },
            ].map((feature, i) => (
              <motion.div 
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass group p-10 rounded-[3.5rem] border-white/5 hover:border-white/20 transition-all hover:-translate-y-2 relative overflow-hidden"
              >
                <div className={`absolute top-0 right-0 w-32 h-32 bg-${feature.color}/5 blur-[60px] opacity-0 group-hover:opacity-100 transition-opacity`} />
                <div className={`w-16 h-16 bg-${feature.color}/10 rounded-2xl flex items-center justify-center text-${feature.color} mb-8 group-hover:scale-110 transition-transform`}>
                  {React.cloneElement(feature.icon as React.ReactElement, { size: 28 })}
                </div>
                <h3 className="text-2xl font-black uppercase tracking-tight mb-4">{feature.title}</h3>
                <p className="text-sm text-white/40 leading-relaxed font-medium">
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-40 bg-white/[0.02] border-y border-white/5 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-brand-neon/5 to-transparent opacity-20" />
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-10 mb-24">
             <div className="space-y-4">
                <p className="text-[10px] font-black uppercase tracking-[0.5em] text-brand-purple">Operational Flow</p>
                <h2 className="text-6xl font-black uppercase tracking-tighter">The Sovereignty Protocol</h2>
             </div>
             <p className="text-sm text-white/20 max-w-sm font-black uppercase tracking-widest italic">Four stages of digital evolution within the Swaraj Matrix.</p>
          </div>

          <div className="grid md:grid-cols-4 gap-12 relative">
             <div className="absolute top-1/2 left-0 right-0 h-px bg-white/5 hidden lg:block" />
             {[
               { step: "01", title: "Create Identity", desc: "Encrypt your neural persona on-chain." },
               { step: "02", title: "Emit Signals", desc: "Broadcast intelligence to the grid." },
               { step: "03", title: "Sync Network", desc: "Align with peer nodes and AI systems." },
               { step: "04", title: "Generate Value", desc: "Convert reputation into yield." },
             ].map((item, i) => (
               <div key={item.step} className="space-y-8 relative">
                  <div className="w-20 h-20 bg-[#0B0F1A] border border-white/10 rounded-3xl flex items-center justify-center text-4xl font-black italic tracking-tighter text-brand-neon shadow-2xl relative z-10">
                     {item.step}
                  </div>
                  <div className="space-y-4">
                     <h4 className="text-2xl font-black uppercase tracking-tight">{item.title}</h4>
                     <p className="text-sm text-white/40 font-medium italic">{item.desc}</p>
                  </div>
                  {i < 3 && <div className="absolute top-10 left-20 right-[-3rem] h-px bg-brand-neon/20 hidden lg:block" />}
               </div>
             ))}
          </div>
        </div>
      </section>

      {/* Value Proposition */}
      <section className="py-40 relative">
         <div className="max-w-7xl mx-auto px-6">
            <div className="grid lg:grid-cols-2 gap-24 items-center">
               <div className="space-y-12">
                  <div className="space-y-6">
                     <h2 className="text-7xl font-black uppercase tracking-tighter leading-[0.9]">
                        Turn Intelligence <br />
                        <span className="text-brand-purple">into Income</span>
                     </h2>
                     <p className="text-xl text-white/40 font-medium italic max-w-lg">
                        The traditional social graph extracts value from you. Swaraj provides the tools to extract value from the graph.
                     </p>
                  </div>

                  <div className="space-y-8">
                     {[
                       { title: "AI Automation = Leverage", desc: "Deploy synthetic agents that work while you sleep." },
                       { title: "Network = Distribution", desc: "Own your audience and clear the gatekeepers." },
                       { title: "Systems = Scalability", desc: "Build once, scale infinitely through neural nodes." }
                     ].map(point => (
                       <div key={point.title} className="flex gap-6 group">
                          <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-brand-neon group-hover:bg-brand-neon group-hover:text-black transition-all">
                             <ChevronRight size={24} />
                          </div>
                          <div>
                             <h4 className="text-xl font-black uppercase tracking-tight mb-2 italic">{point.title}</h4>
                             <p className="text-sm text-white/40 leading-relaxed font-medium">{point.desc}</p>
                          </div>
                       </div>
                     ))}
                  </div>
               </div>

               <div className="glass p-12 rounded-[5rem] border-white/5 shadow-3xl bg-gradient-to-br from-brand-purple/5 to-transparent relative group">
                  <div className="absolute inset-0 bg-brand-purple/5 blur-[100px] rounded-full group-hover:blur-[120px] transition-all" />
                  <div className="relative space-y-10 z-10">
                     <div className="p-8 bg-black/40 border border-white/10 rounded-[3rem] space-y-6">
                        <div className="flex items-center justify-between">
                           <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-white/10 rounded-2xl" />
                              <div>
                                 <div className="w-24 h-3 bg-white/20 rounded grow-0 mb-2" />
                                 <div className="w-16 h-2 bg-white/10 rounded grow-0" />
                              </div>
                           </div>
                           <div className="w-20 h-8 bg-brand-neon/10 rounded-full" />
                        </div>
                        <div className="space-y-3">
                           <div className="w-full h-4 bg-white/5 rounded" />
                           <div className="w-[80%] h-4 bg-white/5 rounded" />
                        </div>
                     </div>
                     <div className="flex justify-center">
                        <motion.div 
                          animate={{ rotate: 360 }}
                          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                          className="w-32 h-32 border-4 border-dashed border-brand-neon/20 rounded-full flex items-center justify-center"
                        >
                           <Zap size={40} className="text-brand-neon drop-shadow-[0_0_15px_rgba(0,209,255,0.8)]" />
                        </motion.div>
                     </div>
                     <p className="text-center text-[10px] font-black uppercase tracking-[0.4em] text-white/40">Syncing Intelligence Vectors...</p>
                  </div>
               </div>
            </div>
         </div>
      </section>

      {/* Profile Section Preview */}
      <section className="py-40 bg-brand-purple/[0.02] border-y border-white/5">
         <div className="max-w-7xl mx-auto px-6 text-center space-y-20">
            <div className="max-w-3xl mx-auto space-y-6">
               <p className="text-[10px] font-black uppercase tracking-[0.5em] text-brand-purple">Biological x Synthetic</p>
               <h2 className="text-6xl font-black uppercase tracking-tighter">Your Digital Persona Evolves</h2>
               <p className="text-white/40 italic font-medium text-lg leading-relaxed">
                  Swaraj tracks your contributions, skills, and influence through a multi-dimensional Skill Genome. Your digital self grows as you build.
               </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
               <div className="glass p-10 rounded-[3.5rem] border-white/10 space-y-8">
                  <h4 className="text-sm font-black uppercase tracking-[0.2em] text-brand-neon">Skill Genome</h4>
                  <div className="aspect-square flex items-center justify-center relative">
                     <div className="absolute inset-0 bg-brand-neon/5 blur-[40px] rounded-full" />
                     <div className="w-full h-full border border-white/5 rounded-full flex items-center justify-center p-8">
                        <div className="w-full h-full border-2 border-brand-neon/20 rounded-full animate-pulse" />
                     </div>
                     <BarChart3 size={60} className="absolute text-brand-neon shadow-[0_0_30px_rgba(0,209,255,0.5)]" />
                  </div>
               </div>
               <div className="glass p-10 rounded-[3.5rem] border-white/10 space-y-8 md:scale-110 relative z-10 shadow-3xl bg-[#121826]/80">
                   <div className="flex items-center gap-6 pb-6 border-b border-white/5 text-left">
                      <div className="w-16 h-16 bg-white/5 rounded-2xl border border-white/10" />
                      <div>
                         <h4 className="text-xl font-black tracking-tight">Akrit Pandey</h4>
                         <p className="text-[10px] font-black text-brand-neon uppercase tracking-widest italic">Master Architect</p>
                      </div>
                   </div>
                   <div className="space-y-4 text-left">
                      <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                         <p className="text-[8px] font-black uppercase text-white/20 mb-2">Active Mission</p>
                         <p className="text-xs font-bold leading-none">Launching AI SaaS v.04</p>
                         <div className="w-full h-1.5 bg-white/10 rounded-full mt-3 overflow-hidden">
                            <div className="w-[60%] h-full bg-brand-neon" />
                         </div>
                      </div>
                   </div>
                   <button className="w-full py-4 bg-brand-neon text-black rounded-2xl text-[10px] font-black uppercase tracking-widest">Talk to AI Persona</button>
               </div>
               <div className="glass p-10 rounded-[3.5rem] border-white/10 space-y-8 text-left">
                  <h4 className="text-sm font-black uppercase tracking-[0.2em] text-brand-purple">Signals</h4>
                  <div className="space-y-6">
                     {[1, 2].map(i => (
                       <div key={i} className="p-6 bg-white/5 rounded-[2rem] border border-white/5 space-y-4">
                          <div className="w-20 h-2 bg-white/20 rounded" />
                          <div className="w-full h-2 bg-white/5 rounded" />
                          <div className="w-[80%] h-2 bg-white/5 rounded" />
                       </div>
                     ))}
                  </div>
               </div>
            </div>
         </div>
      </section>

      {/* Vision Statements */}
      <section className="py-60 relative overflow-hidden">
         <div className="absolute inset-0 bg-brand-neon/5 blur-[150px] mix-blend-screen opacity-20" />
         <div className="max-w-7xl mx-auto px-6 text-center space-y-32">
            {[
              "The future belongs to sovereign creators.",
              "Control your data, identity, and income.",
              "Build once. Scale infinitely."
            ].map((text, i) => (
              <motion.h2 
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="text-6xl md:text-9xl font-black uppercase tracking-tighter italic opacity-80 hover:opacity-100 transition-opacity"
              >
                {text}
              </motion.h2>
            ))}
         </div>
      </section>

      {/* Final CTA */}
      <section className="py-40">
         <div className="max-w-7xl mx-auto px-6">
            <div className="glass p-20 rounded-[5rem] text-center space-y-12 relative overflow-hidden group">
               <div className="absolute inset-0 bg-gradient-to-br from-brand-neon/20 via-brand-purple/20 to-transparent animate-gradient bg-[length:200%_auto]" />
               <div className="relative z-10 space-y-8">
                  <h2 className="text-6xl md:text-8xl font-black uppercase tracking-tighter italic">Join the Digital <br /> Sovereignty Movement</h2>
                  <button 
                    onClick={onEnter}
                    className="px-16 py-8 bg-brand-neon text-black rounded-[2.5rem] text-lg font-black uppercase tracking-[0.2em] shadow-[0_0_100px_rgba(0,209,255,0.4)] group-hover:shadow-[0_0_150px_rgba(0,209,255,0.6)] group-hover:scale-105 active:scale-95 transition-all"
                  >
                     Enter Swaraj Network
                  </button>
               </div>
            </div>
         </div>
      </section>

      {/* Footer */}
      <footer className="py-20 border-t border-white/5">
         <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-10 opacity-30">
            <div className="flex items-center gap-3">
               <Shield size={20} />
               <span className="text-lg font-black uppercase italic tracking-tighter">Swaraj OS</span>
            </div>
            
            <div className="flex gap-10">
               {['Protocols', 'Identity', 'Yield', 'Security'].map(link => (
                 <a key={link} href="#" className="text-[10px] font-black uppercase tracking-widest hover:text-white transition-colors">{link}</a>
               ))}
            </div>

            <p className="text-[10px] font-black uppercase tracking-widest">&copy; 2026 Digital Sovereignty Protocol. All rights secured.</p>
         </div>
      </footer>
    </div>
  );
}
