import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, TrendingUp, UserPlus, Zap, BookOpen, Hash, Users, Film, Briefcase } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Discover() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'people' | 'posts' | 'topics'>('posts');

  const trendingTopics = [
    { tag: '#AIEngineering', count: '12.4k' },
    { tag: '#DigitalSovereignty', count: '8.1k' },
    { tag: '#LifeOS', count: '5.2k' },
    { tag: '#SwarajMatrix', count: '3.9k' },
  ];

  const suggestedPeople = [
    { name: 'Dr. Neural', role: 'AGI Researcher', Rep: 98 },
    { name: 'Sovereign Dev', role: 'Protocol Architect', Rep: 92 },
    { name: 'Ether Flow', role: 'System Designer', Rep: 85 },
  ];

  return (
    <div className="space-y-12 pb-20">
      {/* Search Bar */}
      <div className="relative group">
        <div className="absolute inset-0 bg-brand-neon/5 blur-3xl opacity-0 group-focus-within:opacity-100 transition-opacity" />
        <div className="relative glass p-6 rounded-[2.5rem] border-white/10 flex items-center gap-6">
          <Search className="text-white/20" size={24} />
          <input 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search signals, people, skills..."
            className="flex-1 bg-transparent border-none outline-none text-xl font-bold placeholder:text-white/10"
          />
          <button className="px-8 py-3 bg-brand-neon text-black rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-[0_0_30px_rgba(0,209,255,0.3)]">
            Execute Scan
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-12">
        {/* Left: Discovery Feed */}
        <div className="lg:col-span-2 space-y-10">
          <div className="flex items-center gap-2 p-1 bg-white/5 rounded-2xl border border-white/10 w-fit">
            {[
              { id: 'posts', icon: Zap, label: 'Signals' },
              { id: 'people', icon: Users, label: 'Intelligences' },
              { id: 'missions', icon: Briefcase, label: 'Missions' },
              { id: 'topics', icon: Hash, label: 'Continuums' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "px-8 py-4 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-3 transition-all",
                  activeTab === tab.id ? "bg-white text-black shadow-2xl" : "text-white/40 hover:text-white"
                )}
              >
                <tab.icon size={16} /> {tab.label}
              </button>
            ))}
          </div>

          <div className="grid gap-6">
            {activeTab === 'missions' ? (
               <div className="space-y-6">
                  {[1, 2, 3].map(i => (
                    <motion.div key={i} className="glass p-8 rounded-[3rem] border-white/5 hover:border-brand-purple/20 transition-all cursor-pointer group flex items-center justify-between">
                       <div className="flex items-center gap-6">
                          <div className="w-16 h-16 rounded-[2.5rem] bg-brand-purple/10 border border-brand-purple/20 flex items-center justify-center text-brand-purple">
                             <Briefcase size={28} />
                          </div>
                          <div>
                             <h4 className="text-xl font-black uppercase tracking-tight group-hover:text-brand-purple transition-colors">Mission Protocol {i}</h4>
                             <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mt-1">Resource Yield: ₹{i * 10000}</p>
                          </div>
                       </div>
                       <div className="flex items-center gap-4">
                          <button className="px-6 py-2 bg-brand-purple/10 border border-brand-purple/20 rounded-xl text-[8px] font-black uppercase tracking-widest text-brand-purple">View Brief</button>
                       </div>
                    </motion.div>
                  ))}
               </div>
            ) : (
                /* Original Search Results */
                [1, 2, 3].map(i => (
                    <motion.div 
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass p-8 rounded-[3rem] border-white/5 hover:border-brand-neon/20 transition-all cursor-pointer group"
                    >
                        <div className="flex justify-between items-start mb-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/20">
                            <UserPlus size={20} />
                            </div>
                            <div>
                            <h4 className="font-black text-lg tracking-tight uppercase group-hover:text-brand-neon transition-colors">Neural Node {i}72</h4>
                            <p className="text-[10px] font-black text-white/20 uppercase tracking-widest">Protocol Architect</p>
                            </div>
                        </div>
                        <div className="px-3 py-1 bg-brand-neon/10 border border-brand-neon/20 rounded-full text-[8px] font-black text-brand-neon uppercase tracking-widest">
                            Rep 94.2
                        </div>
                        </div>
                        <p className="text-white/60 text-sm leading-relaxed mb-6 font-medium italic">
                        "Exploring the intersection of decentralized compute and autonomous intelligence agents in the SWARAJ ecosystem."
                        </p>
                        <div className="flex gap-2">
                        <span className="px-3 py-1 bg-white/5 rounded-lg text-[8px] font-black text-white/30 uppercase tracking-widest">#AGI</span>
                        <span className="px-3 py-1 bg-white/5 rounded-lg text-[8px] font-black text-white/30 uppercase tracking-widest">#WEB3</span>
                        </div>
                    </motion.div>
                ))
            )}
          </div>
        </div>

        {/* Right: Trending & Suggestions */}
        <div className="space-y-12 text-black dark:text-white">
          {/* Trending */}
          <div className="glass p-8 rounded-[3rem] border-white/5 space-y-8 bg-gradient-to-b from-white/5 to-transparent">
            <div>
              <h3 className="text-xl font-black uppercase tracking-tighter flex items-center gap-3">
                <TrendingUp size={20} className="text-brand-neon" /> Trending Continuums
              </h3>
            </div>
            <div className="space-y-6">
              {trendingTopics.map(topic => (
                <div key={topic.tag} className="flex justify-between items-center group cursor-pointer">
                  <p className="text-sm font-black text-white/60 group-hover:text-brand-neon transition-colors uppercase tracking-tight">{topic.tag}</p>
                  <span className="text-[10px] font-mono font-black text-white/20">{topic.count}</span>
                </div>
              ))}
            </div>
            <button className="w-full py-4 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all">
              See All Topics
            </button>
          </div>

          {/* Suggestions */}
          <div className="glass p-8 rounded-[3rem] border-white/5 space-y-8">
            <h3 className="text-xl font-black uppercase tracking-tighter flex items-center gap-3">
              <UserPlus size={20} className="text-brand-purple" /> Suggested Synapses
            </h3>
            <div className="space-y-6">
              {suggestedPeople.map(person => (
                <div key={person.name} className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-brand-purple/10 border border-brand-purple/20 flex items-center justify-center text-brand-purple font-black uppercase text-xs">
                    {person.name[0]}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-black tracking-tight uppercase leading-none mb-1">{person.name}</p>
                    <p className="text-[8px] font-black text-white/20 uppercase tracking-widest">{person.role}</p>
                  </div>
                  <button className="p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-brand-neon hover:text-black transition-all">
                    <Zap size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
