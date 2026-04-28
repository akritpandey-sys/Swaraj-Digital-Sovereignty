import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Clock, CheckCircle2, AlertCircle, IndianRupee, Send, 
  Globe, Zap, FileText, User, Mail, Activity, Edit3, 
  Briefcase, GraduationCap, Grid, List as ListIcon, 
  Image as ImageIcon, Linkedin, ExternalLink, ChevronRight 
} from 'lucide-react';
import { collection, query, where, getDocs, addDoc, orderBy, onSnapshot, doc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../services/firebase';
import { Project, UserProfile, Post } from '../types';
import { cn } from '../lib/utils';
import SocialFeed from './SocialFeed';
import DigitalIdentityHub from './DigitalIdentityHub';
import Discover from './Discover';
import Channels from './Channels';
import MissionControl from './MissionControl';
import AIAssistantScreen from './AIAssistantScreen';
import PostCreationModal from './PostCreationModal';

export default function ClientDashboard({ profile, activeTab, setActiveTab }: { 
  profile: UserProfile; 
  activeTab: string; 
  setActiveTab: (tab: string) => void;
}) {
  const [showPostModal, setShowPostModal] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [showProjectForm, setShowProjectForm] = useState(false);

  useEffect(() => {
    if (activeTab === 'emit') {
      setShowPostModal(true);
      setActiveTab('home'); // Reset to home after showing modal
    }
  }, [activeTab, setActiveTab]);

  useEffect(() => {
    const q = query(
      collection(db, 'projects'),
      where('clientId', '==', profile.uid),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(q, (s) => {
      setProjects(s.docs.map(d => ({ id: d.id, ...d.data() } as Project)));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'projects'));
    return unsub;
  }, [profile.uid]);

  return (
    <>
      <AnimatePresence mode="wait">
        {activeTab === 'home' && (
          <motion.div key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
             <SocialFeed profile={profile} />
          </motion.div>
        )}

        {activeTab === 'discover' && (
          <motion.div key="discover" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
             <Discover />
          </motion.div>
        )}

        {activeTab === 'channels' && (
          <motion.div key="channels" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
             <Channels />
          </motion.div>
        )}

        {activeTab === 'profile' && (
          <motion.div key="profile" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
             <DigitalIdentityHub profile={profile} />
          </motion.div>
        )}

        {activeTab === 'missions' && (
          <motion.div key="missions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-12">
             <MissionControl profile={profile} />
             {/* Role Specific: Client Projects */}
             <div className="space-y-8">
                <div className="flex items-center justify-between">
                   <h3 className="text-3xl font-black tracking-tighter uppercase">Industrial Projects</h3>
                   <button 
                     onClick={() => setShowProjectForm(true)}
                     className="px-8 py-3 bg-brand-neon text-black rounded-2xl text-[10px] font-black tracking-widest uppercase hover:shadow-[0_0_30px_rgba(0,209,255,0.4)] transition-all"
                   >
                     New Deployment
                   </button>
                </div>
                <div className="grid gap-4">
                  {projects.map(p => (
                    <ProjectCard key={p.id} project={p} />
                  ))}
                  {projects.length === 0 && (
                    <div className="glass p-12 rounded-[2rem] border-dashed border-white/10 text-center text-white/20 uppercase text-xs font-black tracking-widest italic">
                      No deployments active in matrix.
                    </div>
                  )}
                </div>
             </div>
          </motion.div>
        )}

        {activeTab === 'assistant' && (
          <motion.div key="assistant" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
             <AIAssistantScreen profile={profile} />
          </motion.div>
        )}
      </AnimatePresence>

      {showPostModal && <PostCreationModal profile={profile} onClose={() => setShowPostModal(false)} />}
      {showProjectForm && <ProjectForm profile={profile} onClose={() => setShowProjectForm(false)} />}
    </>
  );
}

function ProjectCard({ project }: { project: Project; key?: string }) {
  const statusColors = {
    'Pending': 'text-brand-purple border-brand-purple/20 bg-brand-purple/5',
    'In Progress': 'text-brand-neon border-brand-neon/20 bg-brand-neon/5',
    'Completed': 'text-green-400 border-green-400/20 bg-green-400/5',
    'Canceled': 'text-red-400 border-red-400/20 bg-red-400/5',
    'On Hold': 'text-orange-400 border-orange-400/20 bg-orange-400/5'
  };

  const adminStatusColors = {
    'Submitted': 'bg-white/5 text-white/40',
    'Accepted': 'bg-green-500/10 text-green-400',
    'Rejected': 'bg-red-500/10 text-red-400'
  };

  return (
    <div className="glass p-10 rounded-[3rem] border-white/5 hover:border-brand-neon/30 transition-all group bg-gradient-to-br from-white/5 to-transparent shadow-2xl relative overflow-hidden">
       <div className="absolute top-0 right-0 w-64 h-64 bg-brand-neon/5 blur-[100px] -mr-32 -mt-32 opacity-0 group-hover:opacity-100 transition-opacity" />
       
       <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 relative z-10">
          <div className="space-y-4">
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-brand-neon border border-white/10 group-hover:scale-110 transition-transform">
                   <Briefcase size={24} />
                </div>
                <div>
                   <h4 className="text-2xl font-black tracking-tighter uppercase leading-none">{project.title}</h4>
                   <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mt-2 italic">{project.type} Protocol</p>
                </div>
             </div>
             <p className="text-sm text-white/50 italic font-medium max-w-xl">"{project.description}"</p>
             
             <div className="flex flex-wrap gap-3 pt-2">
                <span className={cn("text-[8px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full border", statusColors[project.status])}>
                   Operational: {project.status}
                </span>
                <span className={cn("text-[8px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full border", adminStatusColors[project.adminStatus])}>
                   Command: {project.adminStatus}
                </span>
                <span className="text-[8px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full border border-white/10 text-white/40">
                   Pay: {project.paymentStatus}
                </span>
             </div>
          </div>

          <div className="flex items-center gap-12 self-end md:self-center">
             <div className="text-right">
                <p className="text-[9px] font-black uppercase text-white/20 tracking-widest mb-1">Resource Yield</p>
                <p className="text-3xl font-mono font-black text-brand-neon tracking-tighter">₹{project.budget.toLocaleString()}</p>
             </div>
             <div className="text-right">
                <p className="text-[9px] font-black uppercase text-white/20 tracking-widest mb-1">Window</p>
                <p className="text-3xl font-mono font-black">{project.deadline}D</p>
             </div>
             <button className="p-4 bg-white/5 hover:bg-brand-neon hover:text-black rounded-2xl transition-all border border-white/10 group-hover:shadow-[0_0_30px_rgba(0,209,255,0.4)]">
                <ChevronRight size={24} />
             </button>
          </div>
       </div>

       {/* Sub-details (Milestones) */}
       {project.status !== 'Pending' && (
         <div className="mt-10 pt-10 border-t border-white/5 grid md:grid-cols-3 gap-6 relative z-10">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex items-center gap-4 bg-white/2 p-4 rounded-2xl border border-white/2">
                 <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center text-green-400">
                    <CheckCircle2 size={16} />
                 </div>
                 <div>
                    <p className="text-[9px] font-black uppercase text-white/20 tracking-widest">Phase 0{i}</p>
                    <p className="text-[11px] font-bold">Synchronize Node {i}</p>
                 </div>
              </div>
            ))}
         </div>
       )}
    </div>
  );
}

function ProjectForm({ profile, onClose }: { profile: UserProfile; onClose: () => void }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    budget: '',
    deadline: '',
    type: 'Website'
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'projects'), {
        ...formData,
        budget: Number(formData.budget),
        deadline: Number(formData.deadline),
        clientId: profile.uid,
        status: 'Pending',
        adminStatus: 'Submitted',
        paymentStatus: 'Unpaid',
        createdAt: new Date().toISOString()
      });
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-brand-bg/80 backdrop-blur-md">
       <div className="absolute inset-0" onClick={onClose} />
       <motion.div initial={{ y: 20 }} animate={{ y: 0 }} className="glass p-10 rounded-[3rem] w-full max-w-2xl relative z-20 border-white/10 shadow-[0_40px_100px_rgba(0,0,0,0.8)]">
          <h3 className="text-3xl font-black mb-8 uppercase tracking-tighter">Initialize Deployment</h3>
          <form onSubmit={handleSubmit} className="space-y-6">
             <div className="space-y-2">
                <label className="text-[10px] uppercase font-black tracking-widest text-white/20 ml-1">Objective Title</label>
                <input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 focus:border-brand-neon outline-none text-sm font-bold" />
             </div>
             <div className="space-y-2">
                <label className="text-[10px] uppercase font-black tracking-widest text-white/20 ml-1">Functional Description</label>
                <textarea required rows={4} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 focus:border-brand-neon outline-none text-sm font-bold resize-none" />
             </div>
             <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                   <label className="text-[10px] uppercase font-black tracking-widest text-white/20 ml-1">Budget Allocation (₹)</label>
                   <input required type="number" value={formData.budget} onChange={e => setFormData({...formData, budget: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 focus:border-brand-neon outline-none text-sm font-bold" />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] uppercase font-black tracking-widest text-white/20 ml-1">Time Horizon (Days)</label>
                   <input required type="number" value={formData.deadline} onChange={e => setFormData({...formData, deadline: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 focus:border-brand-neon outline-none text-sm font-bold" />
                </div>
             </div>
             <div className="flex gap-4 pt-4">
                <button type="button" onClick={onClose} className="flex-1 py-4 bg-white/5 hover:bg-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest">Abort</button>
                <button disabled={submitting} type="submit" className="flex-1 py-4 bg-brand-neon text-black rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl">
                   {submitting ? 'SEQUENCING...' : 'INITIALIZE PROTOCOL'}
                </button>
             </div>
          </form>
       </motion.div>
    </motion.div>
  );
}
