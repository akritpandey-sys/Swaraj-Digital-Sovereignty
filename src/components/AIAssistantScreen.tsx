import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Brain, Cpu, MessageSquare, Sparkles, Zap, 
  Search, Shield, Rocket, Activity, Send, User,
  LineChart, PlusCircle, FileText
} from 'lucide-react';
import { cn } from '../lib/utils';
import { chatWithAIPersona } from '../services/geminiService';
import { UserProfile } from '../types';

export default function AIAssistantScreen({ profile }: { profile: UserProfile }) {
  const [messages, setMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([
    { role: 'model', text: `Neural connection established. I am your Integrated Assistant for SWARAJ Matrix. How shall we optimize your Life OS today?` }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    
    const userMsg = input.trim();
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setLoading(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));
      
      const response = await chatWithAIPersona(
        profile.name || 'Anonymous Intelligence',
        profile.tagline || 'System Synchronized',
        profile.about || 'Stealth Mode Entity',
        history,
        userMsg
      );

      setMessages(prev => [...prev, { role: 'model', text: response }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', text: 'Critical Error: Neural link severed.' }]);
    } finally {
      setLoading(false);
    }
  };

  const assistOptions = [
    { label: 'Generate Post', icon: <PlusCircle size={18} />, color: 'brand-neon' },
    { label: 'Analyze Profile', icon: <Brain size={18} />, color: 'brand-purple' },
    { label: 'Find Opportunities', icon: <Search size={18} />, color: 'brand-neon' },
    { label: 'Build Growth Plan', icon: <Rocket size={18} />, color: 'orange-500' },
  ];

  return (
    <div className="h-[calc(100vh-200px)] flex gap-12">
      {/* Sidebar: AI Capabilities */}
      <div className="w-96 flex flex-col gap-8">
        <div className="glass p-10 rounded-[3.5rem] border-white/10 bg-gradient-to-br from-brand-neon/5 to-transparent">
          <div className="flex items-center gap-6 mb-8 text-brand-neon">
            <div className="w-16 h-16 bg-brand-neon/20 rounded-3xl flex items-center justify-center border border-brand-neon/40 shadow-[0_0_30px_rgba(0,209,255,0.2)]">
              <Sparkles size={32} />
            </div>
            <div>
              <h3 className="text-2xl font-black tracking-tighter uppercase leading-none">Neural Core</h3>
              <p className="text-[10px] uppercase font-black tracking-[0.4em] opacity-40 mt-1">Swaraj v0.69</p>
            </div>
          </div>
          
          <div className="space-y-4">
            {assistOptions.map(opt => (
              <button 
                key={opt.label}
                className="w-full p-5 glass rounded-[2rem] border-white/5 hover:border-brand-neon/30 hover:bg-white/5 transition-all flex items-center gap-4 group"
              >
                <div className={cn("p-3 rounded-xl bg-white/5 group-hover:scale-110 transition-transform", `text-${opt.color}`)}>
                  {opt.icon}
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-white/60 group-hover:text-white">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 glass p-10 rounded-[3.5rem] border-white/5 space-y-8 overflow-hidden relative">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-brand-purple/5 pointer-events-none" />
          <h4 className="text-xl font-black uppercase tracking-tighter flex items-center gap-3">
             <Activity size={20} className="text-brand-purple" /> System Status
          </h4>
          <div className="space-y-6">
             <StatusItem label="Neural Sync" value="Locked" color="brand-neon" />
             <StatusItem label="Data Ingestion" value="Active" color="brand-neon" />
             <StatusItem label="Prediction Confidence" value="98.4%" color="brand-purple" />
             <StatusItem label="Latency" value="12ms" color="brand-neon" />
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col glass rounded-[4rem] border-white/10 overflow-hidden relative shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-transparent pointer-events-none" />
        
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-12 space-y-8 scrollbar-hide">
          {messages.map((msg, i) => (
            <motion.div 
              key={i} 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "flex gap-6 max-w-[85%]",
                msg.role === 'user' ? "ml-auto flex-row-reverse text-right" : "mr-auto"
              )}
            >
               <div className={cn(
                 "w-12 h-12 rounded-2xl shrink-0 border mt-1 flex items-center justify-center relative",
                 msg.role === 'model' ? "bg-brand-neon/10 border-brand-neon/20 text-brand-neon" : "bg-white/10 border-white/10 text-white/40"
               )}>
                  {msg.role === 'model' ? <Brain size={20} /> : <User size={20} />}
                  {msg.role === 'model' && <div className="absolute inset-0 bg-brand-neon opacity-20 animate-pulse rounded-2xl" />}
               </div>
               <div className={cn(
                 "p-8 rounded-[2.5rem] text-sm leading-relaxed",
                 msg.role === 'model' ? "bg-white/5 border border-white/10 text-white font-medium italic shadow-inner" : "bg-brand-neon text-black font-black shadow-xl"
               )}>
                  {msg.text}
               </div>
            </motion.div>
          ))}
          {loading && (
             <div className="flex gap-4">
                <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-brand-neon animate-spin">
                   <Activity size={20} />
                </div>
                <div className="p-6 bg-white/5 rounded-[2rem] border border-white/10 flex items-center gap-1.5">
                   <div className="w-1.5 h-1.5 bg-brand-neon rounded-full animate-bounce [animation-delay:-0.3s]" />
                   <div className="w-1.5 h-1.5 bg-brand-neon rounded-full animate-bounce [animation-delay:-0.15s]" />
                   <div className="w-1.5 h-1.5 bg-brand-neon rounded-full animate-bounce" />
                </div>
             </div>
          )}
        </div>

        {/* Neural Input */}
        <div className="p-10 border-t border-white/5 bg-black/60 relative">
          <form onSubmit={handleSend} className="relative group max-w-4xl mx-auto">
             <div className="absolute inset-0 bg-brand-neon/5 blur-2xl group-focus-within:opacity-100 opacity-0 transition-opacity" />
             <div className="relative flex items-center gap-4 bg-white/5 border border-white/10 rounded-[2.5rem] p-4 pl-12 focus-within:border-brand-neon transition-all shadow-2xl">
                <input 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Broadcast instructions to Neural Core..."
                  className="flex-1 bg-transparent border-none outline-none text-base font-bold placeholder:text-white/10"
                />
                <button 
                  disabled={!input.trim() || loading}
                  className="px-12 py-5 bg-brand-neon text-black rounded-3xl text-xs font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all disabled:opacity-20 shadow-[0_0_30px_rgba(0,209,255,0.4)]"
                >
                   EXECUTE
                </button>
             </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function StatusItem({ label, value, color }: any) {
  return (
    <div className="flex justify-between items-center px-4 py-3 bg-white/5 rounded-2xl border border-white/5">
      <span className="text-[9px] font-black uppercase text-white/20 tracking-widest">{label}</span>
      <span className={cn("text-[10px] font-black uppercase tracking-widest", `text-${color}`)}>{value}</span>
    </div>
  );
}
