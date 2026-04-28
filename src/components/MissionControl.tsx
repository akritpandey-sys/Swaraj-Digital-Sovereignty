import React from 'react';
import { motion } from 'framer-motion';
import { 
  Target, TrendingUp, BarChart3, Rocket, Zap, 
  ArrowUpRight, CheckCircle2, Clock, Brain, Activity,
  PieChart, Layout
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { cn } from '../lib/utils';

import { UserProfile } from '../types';

const mockData = [
  // ...
];

export default function MissionControl({ profile }: { profile: UserProfile }) {
  const stats = profile.missionStats || { 
    income: { current: 64200, target: 100000 },
    skill: { current: 84, target: 150 }
  };

  return (
    <div className="space-y-12 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/5 pb-10">
        <div>
          <h2 className="text-4xl font-black tracking-tighter uppercase mb-2">Growth Dashboard</h2>
          <p className="text-white/20 text-xs uppercase font-black tracking-[0.4em] italic flex items-center gap-2">
            <Activity size={12} className="text-brand-neon" /> Operational Yield Metrics
          </p>
        </div>
        <div className="flex gap-4">
          <div className="px-6 py-4 bg-white/5 border border-white/10 rounded-2xl">
            <p className="text-[8px] font-black uppercase text-white/20 mb-1">Time to Goal</p>
            <p className="text-xl font-mono font-black text-brand-neon">42d : 12h</p>
          </div>
          <button className="px-8 py-4 bg-brand-neon text-black rounded-2xl text-[10px] font-black uppercase tracking-widest hover:shadow-[0_0_40px_rgba(0,209,255,0.4)] transition-all">
            Initiate Expansion
          </button>
        </div>
      </div>

      {/* Goal Summary */}
      <div className="grid md:grid-cols-2 gap-8">
        <GoalCard 
          icon={<Zap />} 
          title="Income Trajectory" 
          current={`₹${stats.income.current.toLocaleString()}`} 
          target={`₹${stats.income.target.toLocaleString()}`} 
          progress={(stats.income.current / stats.income.target) * 100}
          color="neon"
        />
        <GoalCard 
          icon={<Brain />} 
          title="Skill Convergence" 
          current={`${stats.skill.current} XP`} 
          target={`${stats.skill.target} XP`} 
          progress={(stats.skill.current * 100) / stats.skill.target}
          color="purple"
        />
      </div>

      {/* Analytics Grid */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <div className="lg:col-span-2 glass p-10 rounded-[4rem] border-white/5">
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-xl font-black uppercase tracking-tighter flex items-center gap-3">
              <TrendingUp size={22} className="text-brand-neon" /> Growth Continuum
            </h3>
            <div className="flex gap-2">
              {['7D', '30D', '90D'].map(period => (
                <button key={period} className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-[8px] font-black uppercase hover:bg-brand-neon hover:text-black transition-all">
                  {period}
                </button>
              ))}
            </div>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00D1FF" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#00D1FF" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff05" />
                <XAxis dataKey="name" stroke="#ffffff20" fontSize={10} tickMargin={10} axisLine={false} tickLine={false} />
                <YAxis stroke="#ffffff20" fontSize={10} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #ffffff10', borderRadius: '16px' }}
                  itemStyle={{ color: '#00D1FF', fontSize: '12px', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="growth" stroke="#00D1FF" strokeWidth={4} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Side Stats */}
        <div className="space-y-8">
           <div className="glass p-8 rounded-[3rem] border-white/5 flex flex-col justify-between h-full bg-gradient-to-br from-white/5 to-transparent">
              <div className="flex justify-between items-start">
                 <div className="p-4 bg-brand-purple/20 border border-brand-purple/30 rounded-2xl text-brand-purple">
                    <Rocket size={24} />
                 </div>
                 <div className="text-right">
                    <p className="text-[8px] font-black uppercase text-white/20">Operational Efficiency</p>
                    <p className="text-3xl font-black">94.2%</p>
                 </div>
              </div>
              <div className="space-y-4">
                 <p className="text-[10px] font-black uppercase tracking-widest text-brand-purple">Next Milestone:</p>
                 <h4 className="text-xl font-bold tracking-tight">Sovereign Tier Access</h4>
                 <p className="text-xs text-white/40 italic">"Requires 30 days of consistent signal emission."</p>
                 <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-brand-purple w-4/5 shadow-[0_0_10px_rgba(168,85,247,0.5)]" />
                 </div>
              </div>
           </div>
        </div>
      </div>

      {/* Task Matrix */}
      <div className="space-y-8">
        <h3 className="text-2xl font-black tracking-tighter uppercase flex items-center gap-3 pl-4">
          <CheckCircle2 size={24} className="text-brand-neon" /> Daily Execution Matrix
        </h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { task: 'Emit Signal', time: '09:00', xp: '+10 XP', status: 'Done' },
            { task: 'Sync Network', time: '11:30', xp: '+5 XP', status: 'Pending' },
            { task: 'Neural Training', time: '15:00', xp: '+25 XP', status: 'Pending' },
            { task: 'Market Review', time: '18:00', xp: '+15 XP', status: 'Done' },
          ].map(task => (
            <div key={task.task} className={cn(
              "glass p-6 rounded-[2rem] border-white/5 hover:border-white/10 transition-all",
              task.status === 'Done' ? "opacity-40" : "bg-gradient-to-br from-brand-neon/5 to-transparent"
            )}>
              <div className="flex justify-between items-start mb-4">
                <span className="text-[8px] font-mono font-black text-white/20">{task.time}</span>
                <span className="text-[8px] font-black text-brand-neon tracking-widest uppercase">{task.xp}</span>
              </div>
              <h5 className="font-bold mb-1">{task.task}</h5>
              <div className="flex items-center gap-2">
                <Clock size={10} className="text-white/20" />
                <span className="text-[8px] font-black text-white/20 uppercase tracking-widest">
                  {task.status === 'Done' ? 'Cycle Completed' : 'Waiting for Input'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function GoalCard({ icon, title, current, target, progress, color }: any) {
  const isNeon = color === 'neon';
  return (
    <div className="glass p-10 rounded-[4rem] border-white/5 relative overflow-hidden group">
      <div className={cn(
        "absolute -right-10 -top-10 lg:w-40 lg:h-40 bg-brand-neon/5 blur-[80px] rounded-full",
        !isNeon && "bg-brand-purple/5"
      )} />
      <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
        <div className={cn(
          "w-20 h-20 rounded-[2rem] flex items-center justify-center text-black shadow-2xl",
          isNeon ? "bg-brand-neon" : "bg-brand-purple"
        )}>
          {React.cloneElement(icon, { size: 36 })}
        </div>
        <div className="flex-1 text-center md:text-left">
          <p className="text-[10px] font-black uppercase text-white/30 tracking-[0.3em] mb-2">{title}</p>
          <div className="flex items-baseline justify-center md:justify-start gap-3">
            <span className="text-4xl font-black tracking-tighter">{current}</span>
            <span className="text-xs font-black text-white/10 uppercase tracking-widest">of {target}</span>
          </div>
          <div className="mt-6 flex items-center gap-4">
            <div className="flex-1 h-3 bg-white/5 rounded-full overflow-hidden p-1 border border-white/10">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                className={cn(
                  "h-full rounded-full shadow-[0_0_15px_rgba(0,0,0,0.5)]",
                  isNeon ? "bg-brand-neon" : "bg-brand-purple"
                )} 
              />
            </div>
            <span className={cn(
              "text-xs font-black font-mono",
              isNeon ? "text-brand-neon" : "text-brand-purple"
            )}>{progress}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
