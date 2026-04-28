import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, MessageSquare, Plus, Send, Zap, Brain, Sparkles, 
  MoreHorizontal, Phone, Video, User, Info, Activity
} from 'lucide-react';
import { cn } from '../lib/utils';
import { summarizeContent } from '../services/geminiService';

export default function Channels() {
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const mockChats = [
    { id: '1', name: 'Dr. Neural', role: 'AGI Researcher', lastMsg: 'The continuum hypothesis is confirmed.', time: '12m', status: 'online' },
    { id: '2', name: 'Sovereign Dev', role: 'Protocol Architect', lastMsg: 'Shard 04 is ready for execution.', time: '1h', status: 'offline' },
    { id: '3', name: 'Ether Flow', role: 'System Designer', lastMsg: 'Visual identity vectors synced.', time: '3h', status: 'online' },
  ];

  const handleAISuggestion = async (type: string) => {
    if (isProcessing) return;
    setIsProcessing(true);
    try {
      if (type === 'Suggest Reply') {
        setInput("AI SUGGESTION: I see your point. Let's explore the neural implications of that shard deployment.");
      } else if (type === 'Summarize Chat') {
        const summary = await summarizeContent("The discussion revolves around the confirmation of the continuum hypothesis and the readiness of Shard 04 for execution.");
        alert(`AI CHAT SUMMARY:\n\n${summary}`);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="h-[calc(100vh-200px)] flex gap-8">
      {/* Sidebar: Chat List */}
      <div className="w-80 flex flex-col gap-6">
        <div className="glass p-6 rounded-[2.5rem] border-white/10 flex items-center gap-4">
          <Search size={18} className="text-white/20" />
          <input placeholder="Scan frequencies..." className="bg-transparent border-none outline-none text-xs font-bold w-full uppercase tracking-widest placeholder:text-white/10" />
        </div>

        <div className="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-hide">
          {mockChats.map(chat => (
            <motion.div
              key={chat.id}
              onClick={() => setSelectedChat(chat.id)}
              whileHover={{ x: 10 }}
              className={cn(
                "glass p-6 rounded-[2rem] border-white/5 cursor-pointer transition-all",
                selectedChat === chat.id ? "bg-white/10 border-brand-neon/30 shadow-[0_0_40px_rgba(0,209,255,0.1)]" : "hover:bg-white/5"
              )}
            >
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/20 font-black uppercase overflow-hidden">
                    {chat.name[0]}
                  </div>
                  {chat.status === 'online' && (
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-brand-neon rounded-lg border-4 border-[#0a0a0a] shadow-[0_0_10px_rgba(0,209,255,0.5)]" />
                  )}
                </div>
                <div className="flex-1 overflow-hidden">
                  <div className="flex justify-between items-center mb-1">
                    <h4 className="font-black text-sm tracking-tight uppercase truncate">{chat.name}</h4>
                    <span className="text-[8px] font-black text-white/20 uppercase">{chat.time}</span>
                  </div>
                  <p className="text-[10px] text-white/40 truncate font-medium italic">"{chat.lastMsg}"</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <button className="w-full py-4 bg-brand-neon text-black rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-3">
          <Plus size={16} /> NEW SIGNAL
        </button>
      </div>

      {/* Main: Chat View */}
      <div className="flex-1 flex flex-col glass rounded-[4rem] border-white/5 overflow-hidden relative">
        {selectedChat ? (
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="px-10 py-6 border-b border-white/5 flex items-center justify-between bg-white/5 backdrop-blur-2xl">
              <div className="flex items-center gap-6">
                <div className="w-12 h-12 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-center text-brand-neon">
                  <User size={20} />
                </div>
                <div>
                  <h4 className="text-xl font-black tracking-tighter uppercase">{mockChats.find(c => c.id === selectedChat)?.name}</h4>
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-brand-neon rounded-full animate-pulse" />
                    <span className="text-[8px] font-black text-brand-neon tracking-widest uppercase">Encryption Active</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <button className="p-3 bg-white/5 border border-white/10 rounded-xl hover:text-brand-neon transition-colors"><Phone size={18} /></button>
                <button className="p-3 bg-white/5 border border-white/10 rounded-xl hover:text-brand-neon transition-colors"><Video size={18} /></button>
                <button className="p-3 bg-white/5 border border-white/10 rounded-xl hover:text-brand-neon transition-colors"><Info size={18} /></button>
              </div>
            </div>

            {/* AI Assist Bar */}
            <div className="px-10 py-3 bg-brand-purple/10 border-b border-brand-purple/20 flex items-center gap-6">
              <div className="flex items-center gap-2 text-brand-purple">
                <Sparkles size={14} className="animate-pulse" />
                <span className="text-[8px] font-black uppercase tracking-widest">AI Assistants Active:</span>
              </div>
              <div className="flex gap-3 overflow-x-auto scrollbar-hide">
                {['Suggest Reply', 'Summarize Chat', 'Sense Check', 'Fact Map'].map(at => (
                  <button 
                    key={at} 
                    onClick={() => handleAISuggestion(at)}
                    disabled={isProcessing}
                    className="px-4 py-1.5 bg-white/5 border border-white/10 rounded-full text-[8px] font-black uppercase tracking-widest text-white/40 hover:bg-brand-purple hover:text-white transition-all whitespace-nowrap disabled:opacity-20"
                  >
                    {at === 'Summarize Chat' && isProcessing ? 'Processing...' : at}
                  </button>
                ))}
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-10 space-y-8 scrollbar-hide">
              <div className="flex justify-center mb-6">
                <span className="px-4 py-1.5 bg-white/5 rounded-full text-[8px] font-black uppercase text-white/20 tracking-[0.2em] border border-white/5">Signal Archive Start (2026-04-28)</span>
              </div>
              
              <div className="flex gap-4 max-w-[80%]">
                <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center shrink-0 text-white/40"><User size={16} /></div>
                <div className="p-6 rounded-[2rem] bg-white/5 border border-white/10 text-sm font-medium leading-relaxed italic text-white/80">
                  "I've initialized the new neural architecture. Syncing with the Swaraj matrix now."
                </div>
              </div>

              <div className="flex gap-4 max-w-[80%] flex-row-reverse ml-auto">
                <div className="w-10 h-10 rounded-xl bg-brand-neon/20 border border-brand-neon/30 flex items-center justify-center shrink-0 text-brand-neon"><User size={16} /></div>
                <div className="p-6 rounded-[2rem] bg-brand-neon text-black text-sm font-black leading-relaxed shadow-[0_10px_30px_rgba(0,209,255,0.2)]">
                  "Confirm protocol. We are ready for full execution. What's the signal strength?"
                </div>
              </div>
            </div>

            {/* Input Area */}
            <div className="p-8 bg-black/40 border-t border-white/5">
              <div className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-3xl p-3 pl-8 focus-within:border-brand-neon/40 transition-all">
                <input 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Transmit intelligence..." 
                  className="flex-1 bg-transparent border-none outline-none text-sm font-bold placeholder:text-white/10" 
                />
                <button className="w-14 h-11 bg-brand-neon text-black rounded-2xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-xl">
                  <Send size={18} />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center p-12 text-center">
            <div className="w-32 h-32 bg-white/5 rounded-[3rem] border border-white/10 flex items-center justify-center text-white/10 mb-8 relative">
              <div className="absolute inset-0 bg-brand-neon/5 blur-3xl animate-pulse" />
              <MessageSquare size={64} className="relative z-10" />
            </div>
            <h3 className="text-4xl font-black tracking-tighter uppercase mb-4">No Signal Selected</h3>
            <p className="text-white/20 text-xs uppercase font-black tracking-[0.4em] italic mb-10">Select a frequency node to begin intelligence exchange.</p>
            <button className="px-12 py-5 bg-white text-black rounded-2xl text-[10px] font-black uppercase tracking-widest hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] transition-all">
              Initialize New Resonance
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
