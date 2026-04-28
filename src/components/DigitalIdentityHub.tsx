import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, Mail, Linkedin, Edit3, Briefcase, GraduationCap, Grid, 
  List as ListIcon, Image as ImageIcon, Zap, Target, Award, 
  ChevronRight, Brain, Cpu, MessageSquare, Sparkles, BarChart3,
  TrendingUp, Shield, Rocket, Activity
} from 'lucide-react';
import { collection, query, where, orderBy, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { UserProfile, Post, Mission, Reputation, SkillNode } from '../types';
import { cn } from '../lib/utils';
import { PostCard } from './SocialFeed';
import ProfileEditModal from './ProfileEditModal';
import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis, Tooltip } from 'recharts';
import { chatWithAIPersona } from '../services/geminiService';

export default function DigitalIdentityHub({ profile, onNavigateToAssistant }: { 
  profile: UserProfile; 
  onNavigateToAssistant?: () => void;
}) {
  const [showEdit, setShowEdit] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);
  const [showChat, setShowChat] = useState(false);

  useEffect(() => {
    const q = query(
      collection(db, 'posts'), 
      where('userId', '==', profile.uid),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(q, (s) => {
      setPosts(s.docs.map(d => ({ id: d.id, ...d.data() } as Post)));
    });
    return unsub;
  }, [profile.uid]);

  // Neural progression data from profile
  const missions: Mission[] = profile.activeMissions?.length ? profile.activeMissions : [
    { id: '1', title: 'Neural Network Expansion', progress: 65, type: 'Skill', goal: 'Master Advanced AGI Architectures' },
    { id: '2', title: 'Capital Accumulation v1', progress: 30, type: 'Income', goal: 'Reach $10k recurring revenue' },
  ];

  const reputation: Reputation = profile.reputation || {
    signalStrength: 85,
    knowledgeScore: 92,
    executionScore: 78,
    level: 'Operator'
  };

  const skillGenome: SkillNode[] = profile.skillGenome?.length ? profile.skillGenome : [
    { name: 'AI Engineering', level: 90, category: 'Tech' },
    { name: 'Strategic Growth', level: 75, category: 'Business' },
    { name: 'Full-Stack Protocol', level: 85, category: 'Tech' },
    { name: 'Neural Design', level: 60, category: 'Creative' },
  ];

  const repData = [
    { name: 'Signal', value: reputation.signalStrength, fill: '#00D1FF' },
    { name: 'Knowledge', value: reputation.knowledgeScore, fill: '#A855F7' },
    { name: 'Execution', value: reputation.executionScore, fill: '#10B981' },
  ];

  const handleNeuralSync = () => {
    if (onNavigateToAssistant) {
      onNavigateToAssistant();
    } else {
      setShowChat(true);
    }
  };

  return (
    <div className="space-y-12 pb-20">
       {/* Hero Identity Section */}
       <div className="relative glass p-12 rounded-[4rem] border-white/5 overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-neon/10 via-transparent to-brand-purple/10 opacity-50" />
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-brand-neon/10 blur-[120px] rounded-full animate-pulse" />
          
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-12">
             {/* Profile Avatar */}
             <div className="relative">
                <div className="w-48 h-48 rounded-[3.5rem] bg-brand-bg border-2 border-white/10 p-2 shadow-2xl overflow-hidden group/avatar">
                   {profile.profilePic ? (
                     <img src={profile.profilePic} alt="" className="w-full h-full object-cover rounded-[2.8rem] transition-transform duration-700 group-hover/avatar:scale-110" />
                   ) : (
                     <div className="w-full h-full flex items-center justify-center text-white/5">
                        <User size={80} />
                     </div>
                   )}
                   <motion.div 
                     animate={{ rotate: 360 }}
                     transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                     className="absolute inset-0 border-2 border-dashed border-brand-neon/30 rounded-[3.5rem] pointer-events-none" 
                   />
                </div>
                <div className="absolute -bottom-2 -right-2 px-4 py-2 bg-brand-neon text-black rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl">
                   Lvl. {reputation.level}
                </div>
             </div>

             {/* Main Info */}
             <div className="flex-1 text-center md:text-left">
                <div className="flex items-center gap-3 justify-center md:justify-start mb-4">
                   <span className="px-3 py-1 bg-white/5 rounded-full border border-white/10 text-[8px] font-black uppercase text-white/40 tracking-[0.3em]">Identity Hub Verified</span>
                   <Shield size={14} className="text-brand-neon" />
                </div>
                <h2 className="text-6xl font-black tracking-tighter mb-2 leading-none uppercase">{profile.name || 'Anonymous Intelligence'}</h2>
                <p className="text-xl text-brand-neon font-black tracking-widest uppercase mb-6 opacity-80">{profile.headline || 'System Architect'}</p>
                
                <div className="flex flex-wrap justify-center md:justify-start gap-4">
                   <button 
                     onClick={() => setShowEdit(true)}
                     className="px-8 py-4 bg-white text-black rounded-2xl text-[10px] font-black uppercase tracking-widest hover:shadow-[0_0_40px_rgba(255,255,255,0.4)] transition-all flex items-center gap-3"
                   >
                      <Edit3 size={16} /> RECODE IDENTITY
                   </button>
                   <button 
                     onClick={handleNeuralSync}
                     className="px-8 py-4 bg-brand-neon/10 border border-brand-neon/30 text-brand-neon rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-brand-neon/20 transition-all flex items-center gap-3"
                   >
                      <Brain size={16} /> NEURAL SYNC
                   </button>
                </div>
             </div>

             {/* Reputation Summary */}
             <div className="w-full md:w-64 h-64 relative bg-black/20 rounded-[3rem] border border-white/5 p-6 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />
                <p className="text-[10px] font-black uppercase tracking-widest text-white/20 mb-4 text-center">Reputation Matrix</p>
                <div className="h-40 w-full flex items-center justify-center">
                   <ResponsiveContainer width="100%" height="100%">
                      <RadialBarChart cx="50%" cy="50%" innerRadius="30%" outerRadius="100%" barSize={10} data={repData}>
                         <RadialBar background dataKey="value" cornerRadius={5} />
                         <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                      </RadialBarChart>
                   </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-2">
                   {repData.map(d => (
                     <div key={d.name} className="text-center">
                        <p className="text-[8px] font-black uppercase tracking-tighter opacity-40">{d.name}</p>
                        <p className="text-xs font-black font-mono" style={{ color: d.fill }}>{d.value}</p>
                     </div>
                   ))}
                </div>
             </div>
          </div>
       </div>

       {/* Secondary Stats Grid */}
       <div className="grid md:grid-cols-3 gap-8">
          {/* Active Missions */}
          <div className="md:col-span-2 space-y-6">
             <div className="flex items-center justify-between pl-4">
                <h3 className="text-2xl font-black tracking-tighter flex items-center gap-3 uppercase">
                   <Target size={24} className="text-brand-neon" /> Active Missions
                </h3>
                <button className="text-[10px] font-black text-white/30 hover:text-white uppercase tracking-widest">View All Missions</button>
             </div>
             <div className="grid gap-6">
                {missions.map(mission => (
                   <div key={mission.id} className="glass p-8 rounded-[3rem] border-white/5 relative group hover:border-brand-neon/20 transition-all overflow-hidden">
                      <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                         {mission.type === 'Skill' ? <Brain size={64} /> : <Rocket size={64} />}
                      </div>
                      <div className="relative z-10">
                         <div className="flex items-center gap-3 mb-4">
                            <span className={cn(
                              "px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border",
                              mission.type === 'Skill' ? "bg-brand-neon/10 text-brand-neon border-brand-neon/20" : "bg-brand-purple/10 text-brand-purple border-brand-purple/20"
                            )}>
                               {mission.type} Protocol
                            </span>
                            <h4 className="text-xl font-black tracking-tight">{mission.title}</h4>
                         </div>
                         <p className="text-sm text-white/40 mb-6 font-medium italic">Target: {mission.goal}</p>
                         <div className="space-y-3">
                            <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-white/30">
                               <span>Sync Progress</span>
                               <span className="text-brand-neon">{mission.progress}%</span>
                            </div>
                            <div className="h-4 bg-white/5 rounded-full overflow-hidden p-1 border border-white/10">
                               <motion.div 
                                 initial={{ width: 0 }}
                                 animate={{ width: `${mission.progress}%` }}
                                 className="h-full bg-gradient-to-r from-brand-neon to-brand-purple rounded-full shadow-[0_0_15px_rgba(0,209,255,0.4)]" 
                               />
                            </div>
                         </div>
                      </div>
                   </div>
                ))}
             </div>
          </div>

          {/* Skill Genome Section */}
          <div className="space-y-6">
             <div className="pl-4">
                <h3 className="text-2xl font-black tracking-tighter flex items-center gap-3 uppercase">
                   <Cpu size={24} className="text-brand-purple" /> Skill Genome
                </h3>
             </div>
             <div className="glass p-8 rounded-[3.5rem] border-white/5 space-y-8 bg-gradient-to-b from-white/5 to-transparent">
                {skillGenome.map((skill, index) => (
                   <div key={skill.name} className="space-y-3">
                      <div className="flex justify-between items-end">
                         <div>
                            <p className="text-[8px] font-black uppercase text-white/20 tracking-widest mb-1">{skill.category}</p>
                            <p className="text-sm font-black tracking-tight uppercase">{skill.name}</p>
                         </div>
                         <span className="text-xs font-mono font-black text-white/30">{skill.level}/100</span>
                      </div>
                      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                         <motion.div 
                           initial={{ width: 0 }}
                           animate={{ width: `${skill.level}%` }}
                           transition={{ delay: index * 0.1 }}
                           className="h-full bg-brand-purple rounded-full opacity-60" 
                         />
                      </div>
                   </div>
                ))}
                <button className="w-full py-4 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-white/10 transition-all mt-4">
                   Analyze New Aptitude
                </button>
             </div>
          </div>
       </div>

       {/* Emission/History Feed */}
       <div className="space-y-10">
          <div className="flex items-center justify-between border-b border-white/5 pb-8">
             <div>
                <h3 className="text-4xl font-black tracking-tighter uppercase">Emission Archive</h3>
                <p className="text-white/20 text-xs uppercase font-black tracking-[0.4em] mt-2 italic">Historical Signal Records</p>
             </div>
             <div className="flex gap-4">
                <div className="px-6 py-3 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-4">
                   <div className="text-right">
                      <p className="text-[8px] font-black uppercase text-white/20">Total Signals</p>
                      <p className="text-xl font-mono font-black">{posts.length}</p>
                   </div>
                   <Activity className="text-brand-neon opacity-20" />
                </div>
             </div>
          </div>

          <div className="grid md:grid-cols-2 gap-10">
             {posts.map((post, i) => (
               <PostCard key={post.id} post={post} currentUser={profile} index={i} />
             ))}
             {posts.length === 0 && (
               <div className="col-span-full py-24 text-center glass rounded-[4rem] border-dashed border-white/10">
                  <p className="text-white/10 text-xl font-black uppercase tracking-[0.5em] italic">No archived signals in local memory.</p>
               </div>
             )}
          </div>
       </div>

       {/* Neural Assistant Chat Integration */}
       <AnimatePresence>
          {showChat && (
            <NeuralAssistant profile={profile} onClose={() => setShowChat(false)} />
          )}
       </AnimatePresence>

       {showEdit && <ProfileEditModal profile={profile} onClose={() => setShowEdit(false)} />}
    </div>
  );
}

function NeuralAssistant({ profile, onClose }: { profile: UserProfile; onClose: () => void }) {
  const [messages, setMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([
    { role: 'model', text: `Neural connection established. Welcome, ${profile.name || 'Entity'}. I am your integrated assistant. How shall we optimize your life OS today?` }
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
        role: m.role as "user" | "model",
        parts: [{ text: m.text }]
      }));
      
      const response = await chatWithAIPersona(
        profile.name || 'Anonymous',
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

  return (
    <motion.div 
      initial={{ opacity: 0, y: 100 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 100 }}
      className="fixed bottom-0 left-0 right-0 z-[110] p-6 lg:p-12 pointer-events-none"
    >
       <div className="max-w-4xl mx-auto w-full pointer-events-auto">
          <div className="glass rounded-[3rem] border-white/20 shadow-[0_-20px_80px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col h-[70vh]">
             {/* Header */}
             <div className="px-10 py-8 border-b border-white/10 flex items-center justify-between bg-white/5 backdrop-blur-2xl">
                <div className="flex items-center gap-6">
                   <div className="w-16 h-16 bg-brand-neon/20 rounded-[2rem] border border-brand-neon/30 flex items-center justify-center text-brand-neon relative overflow-hidden">
                      <div className="absolute inset-0 bg-brand-neon opacity-20 animate-pulse" />
                      <Brain size={32} className="relative z-10" />
                   </div>
                   <div>
                      <h4 className="text-3xl font-black tracking-tighter uppercase">Neural Persona</h4>
                      <p className="text-[10px] font-black text-brand-neon tracking-[0.4em] uppercase">Life OS Optimization Layer</p>
                   </div>
                </div>
                <button onClick={onClose} className="p-4 bg-white/5 rounded-2xl hover:bg-white/10 transition-colors uppercase text-[10px] font-black tracking-widest">Disconnect</button>
             </div>

             {/* Messages */}
             <div className="flex-1 overflow-y-auto p-10 space-y-8 scrollbar-hide">
                {messages.map((msg, i) => (
                  <motion.div 
                    key={i} 
                    initial={{ opacity: 0, x: msg.role === 'model' ? -20 : 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={cn(
                      "flex gap-6 max-w-[85%]",
                      msg.role === 'user' ? "ml-auto flex-row-reverse text-right" : "mr-auto"
                    )}
                  >
                     <div className={cn(
                       "w-12 h-12 rounded-2xl shrink-0 border mt-1 flex items-center justify-center",
                       msg.role === 'model' ? "bg-brand-neon/10 border-brand-neon/20 text-brand-neon" : "bg-white/5 border-white/10 text-white/40"
                     )}>
                        {msg.role === 'model' ? <Zap size={20} /> : <User size={20} />}
                     </div>
                     <div className={cn(
                       "p-6 rounded-[2rem] text-sm leading-relaxed",
                       msg.role === 'model' ? "bg-white/5 border border-white/10 text-white/80 font-medium italic" : "bg-brand-neon text-black font-black"
                     )}>
                        {msg.text}
                     </div>
                  </motion.div>
                ))}
                {loading && (
                   <div className="flex gap-4">
                      <div className="w-12 h-12 bg-brand-neon/10 border border-brand-neon/20 rounded-2xl flex items-center justify-center text-brand-neon animate-pulse">
                         <Activity size={20} />
                      </div>
                      <div className="h-12 w-24 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-center gap-1.5">
                         <div className="w-1.5 h-1.5 bg-brand-neon rounded-full animate-bounce [animation-delay:-0.3s]" />
                         <div className="w-1.5 h-1.5 bg-brand-neon rounded-full animate-bounce [animation-delay:-0.15s]" />
                         <div className="w-1.5 h-1.5 bg-brand-neon rounded-full animate-bounce" />
                      </div>
                   </div>
                )}
             </div>

             {/* Input */}
             <div className="p-8 border-t border-white/10 bg-black/40">
                <form onSubmit={handleSend} className="relative group">
                   <div className="absolute inset-0 bg-brand-neon/5 blur-2xl group-focus-within:opacity-100 opacity-0 transition-opacity" />
                   <div className="relative flex items-center gap-4 bg-white/5 border border-white/10 rounded-3xl p-3 pl-8 focus-within:border-brand-neon/50 transition-all">
                      <input 
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Broadcasting to Neural Core..."
                        className="flex-1 bg-transparent border-none outline-none text-sm font-bold placeholder:text-white/20"
                      />
                      <button 
                        disabled={!input.trim() || loading}
                        className="px-10 py-4 bg-brand-neon text-black rounded-[1.5rem] text-xs font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all disabled:opacity-20"
                      >
                         Sync Signal
                      </button>
                   </div>
                </form>
             </div>
          </div>
       </div>
    </motion.div>
  );
}
