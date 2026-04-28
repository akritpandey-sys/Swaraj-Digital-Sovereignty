import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, Users, Briefcase, FileText, Check, X, Plus, Trash2, 
  User, Activity, ExternalLink, Search, Globe, MessageSquare, Zap 
} from 'lucide-react';
import { collection, query, onSnapshot, updateDoc, doc, deleteDoc, addDoc, getDocs, orderBy } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../services/firebase';
import { Project, UserProfile, Job, Application, Post } from '../types';
import { cn } from '../lib/utils';
import { PostCard } from './SocialFeed';
import SocialFeed from './SocialFeed';
import DigitalIdentityHub from './DigitalIdentityHub';
import Discover from './Discover';
import Channels from './Channels';
import MissionControl from './MissionControl';
import AIAssistantScreen from './AIAssistantScreen';
import PostCreationModal from './PostCreationModal';

export default function AdminDashboard({ profile, activeTab, setActiveTab }: { 
  profile: UserProfile; 
  activeTab: string; 
  setActiveTab: (tab: string) => void;
}) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [showJobForm, setShowJobForm] = useState(false);
  const [adminTab, setAdminTab] = useState<'overview' | 'projects' | 'jobs' | 'users' | 'posts' | 'applications'>('overview');
  const [showPostModal, setShowPostModal] = useState(false);

  useEffect(() => {
    if (activeTab === 'emit') {
      setShowPostModal(true);
      setActiveTab('home');
    }
  }, [activeTab, setActiveTab]);

  useEffect(() => {
    const unsubProjects = onSnapshot(collection(db, 'projects'), (s) => {
      setProjects(s.docs.map(d => ({ id: d.id, ...d.data() } as Project)));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'projects'));

    const unsubUsers = onSnapshot(collection(db, 'users'), (s) => {
      setUsers(s.docs.map(d => ({ ...d.data() } as UserProfile)));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'users'));

    const unsubJobs = onSnapshot(collection(db, 'jobs'), (s) => {
      setJobs(s.docs.map(d => ({ id: d.id, ...d.data() } as Job)));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'jobs'));

    const unsubApps = onSnapshot(collection(db, 'applications'), (s) => {
      setApplications(s.docs.map(d => ({ id: d.id, ...d.data() } as Application)));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'applications'));

    const unsubPosts = onSnapshot(query(collection(db, 'posts'), orderBy('createdAt', 'desc')), (s) => {
      setPosts(s.docs.map(d => ({ id: d.id, ...d.data() } as Post)));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'posts'));

    return () => { unsubProjects(); unsubUsers(); unsubJobs(); unsubApps(); unsubPosts(); };
  }, []);

  const metrics = [
    { title: "Total Users", value: users.length, icon: <Users size={20} />, trend: "Human Capital" },
    { title: "Active Projects", value: projects.filter(p => ['In Progress', 'Pending'].includes(p.status)).length, icon: <FileText size={20} />, trend: "Operational" },
    { title: "Global Signals", value: posts.length, icon: <Globe size={20} />, trend: "Social Feed" },
    { title: "Queue Size", value: applications.filter(a => a.status === 'Pending').length, icon: <Shield size={20} />, trend: "Pending Syncs" },
  ];

  return (
    <AnimatePresence mode="wait">
      {/* ... previous tabs logic ... */}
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

      {(activeTab === 'missions' || activeTab === 'assistant') && (
        <motion.div key="admin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-white/5">
                <div className="flex items-center gap-5">
                <motion.div 
                    animate={{ rotate: [0, 360] }}
                    transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                    className="w-16 h-16 bg-brand-neon/10 border border-brand-neon/30 rounded-2xl flex items-center justify-center text-brand-neon shadow-[0_0_40px_rgba(0,209,255,0.2)]"
                >
                    <Shield size={32} />
                </motion.div>
                <div>
                    <h2 className="text-5xl font-black tracking-tighter uppercase">Command Peak</h2>
                    <p className="text-white/40 text-xs font-black uppercase tracking-[0.4em] italic mt-2">Executive Overview &bull; Matrix Control</p>
                </div>
                </div>
                
                <div className="flex bg-white/5 p-1 rounded-2xl border border-white/10 self-start overflow-x-auto max-w-full">
                {['overview', 'projects', 'jobs', 'users', 'posts', 'applications'].map((tab) => (
                    <button 
                    key={tab}
                    onClick={() => setAdminTab(tab as any)}
                    className={cn(
                        "px-6 py-3 rounded-xl text-[10px] uppercase font-black tracking-[0.15em] transition-all whitespace-nowrap",
                        adminTab === tab ? "bg-white text-black shadow-2xl" : "text-white/40 hover:text-white"
                    )}
                    >
                    {tab}
                    </button>
                ))}
                </div>
            </div>

            {adminTab === 'overview' && (
                <div className="space-y-12">
                    {/* ... metrics grid ... */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        {metrics.map((m, i) => (
                            <div key={m.title} className="glass p-10 rounded-[4rem] border-white/5 group hover:border-brand-neon/20 transition-all bg-gradient-to-br from-white/5 to-transparent">
                                <div className="flex items-center justify-between mb-6">
                                    <div className="p-4 bg-white/5 rounded-2xl text-white/20 group-hover:text-brand-neon transition-colors">{m.icon}</div>
                                </div>
                                <p className="text-white/20 text-[10px] uppercase font-black tracking-widest mb-2">{m.title}</p>
                                <p className="text-5xl font-mono font-black tracking-tighter">{m.value}</p>
                            </div>
                        ))}
                    </div>

                    <div className="grid lg:grid-cols-2 gap-12">
                        <div className="glass p-10 rounded-[4rem] space-y-10">
                            <h3 className="text-2xl font-black uppercase tracking-tighter flex items-center gap-4">
                                <Activity className="text-brand-purple" size={24} />
                                Pending Applications
                            </h3>
                            <div className="space-y-6">
                                {applications.filter(a => a.status === 'Pending').slice(0, 5).map(app => (
                                <div key={app.id} className="flex items-center justify-between py-6 border-b border-white/5 last:border-0 group">
                                    <div className="flex items-center gap-6">
                                        <div className="w-12 h-12 rounded-2xl bg-brand-neon/10 border border-brand-neon/20 flex items-center justify-center text-[10px] font-black text-brand-neon">{app.targetType.slice(0, 4).toUpperCase()}</div>
                                        <div>
                                            <p className="text-sm font-black uppercase tracking-tight">{users.find(u => u.uid === app.applicantId)?.name || 'Anon'} applied</p>
                                            <p className="text-[10px] text-white/20 font-black uppercase tracking-widest">{new Date(app.appliedAt).toLocaleTimeString()}</p>
                                        </div>
                                    </div>
                                    <button onClick={() => setAdminTab('applications')} className="px-6 py-2 bg-white/5 border border-white/5 rounded-xl text-[8px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all">Review</button>
                                </div>
                                ))}
                            </div>
                        </div>

                        {activeTab === 'assistant' ? (
                            <div className="lg:col-span-1">
                                <AIAssistantScreen profile={profile} />
                            </div>
                        ) : (
                            <div className="glass p-10 rounded-[4rem] space-y-10 bg-gradient-to-br from-brand-purple/5 to-transparent">
                                <h3 className="text-2xl font-black uppercase tracking-tighter flex items-center gap-4">
                                    <Shield className="text-brand-neon" size={24} />
                                    Executive Directive
                                </h3>
                                <div className="p-10 bg-white/5 border border-white/10 rounded-[3rem] relative overflow-hidden">
                                    <div className="absolute inset-0 bg-brand-neon/2 pointer-events-none" />
                                    <p className="text-xl italic text-white/60 mb-10 font-medium leading-relaxed">"The mission is simple: Synchronize global intelligence and ensure the sovereignty of every node in our matrix. Execute with excellence."</p>
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-2xl bg-brand-neon/20 border border-brand-neon/30 flex items-center justify-center text-brand-neon font-black">AP</div>
                                        <div>
                                            <p className="text-sm font-black uppercase tracking-tighter leading-none">Akrit Pandey</p>
                                            <p className="text-[8px] uppercase font-black text-brand-neon tracking-widest mt-1 opacity-60">Command Intelligence</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {adminTab === 'applications' && (
                <div className="grid gap-6">
                    {applications.map(app => {
                        const target = app.targetType === 'job' ? jobs.find(j => j.id === app.targetId) : projects.find(p => p.id === app.targetId);
                        const user = users.find(u => u.uid === app.applicantId);
                        return (
                            <div key={app.id} className="glass p-8 rounded-[3.5rem] border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-8">
                                <div className="flex items-center gap-6">
                                    <div className="w-16 h-16 rounded-[2rem] bg-white/5 border border-white/10 flex items-center justify-center font-black text-xl text-brand-neon">
                                        {app.targetType === 'job' ? <Zap /> : <Globe />}
                                    </div>
                                    <div>
                                        <h4 className="text-xl font-black uppercase tracking-tight">{user?.name || 'Anonymous Node'}</h4>
                                        <p className="text-[10px] text-white/20 font-black uppercase tracking-widest leading-none mt-2">Target: {target?.title || 'Unknown Asset'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <button 
                                      onClick={() => updateDoc(doc(db, 'applications', app.id), { status: 'Accepted' })}
                                      className="px-8 py-3 bg-green-500/10 text-green-400 border border-green-500/20 rounded-2xl text-[9px] font-black uppercase tracking-widest hover:bg-green-500/20"
                                    >
                                        Approve Sync
                                    </button>
                                    <button 
                                      onClick={() => updateDoc(doc(db, 'applications', app.id), { status: 'Rejected' })}
                                      className="px-8 py-3 bg-red-500/10 text-red-400 border border-red-500/20 rounded-2xl text-[9px] font-black uppercase tracking-widest hover:bg-red-500/20"
                                    >
                                        Deny Node
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {adminTab === 'projects' && (
                <div className="space-y-8">
                     {projects.map(p => (
                        <div key={p.id} className="glass p-8 rounded-[3rem] border-white/5 flex flex-col md:flex-row md:items-center justify-between hover:border-brand-neon/20 transition-all gap-8">
                            <div className="space-y-2">
                                <div className="flex items-center gap-4">
                                    <h4 className="text-2xl font-black uppercase tracking-tight">{p.title}</h4>
                                    <span className={cn("px-3 py-1 rounded-full border border-white/10 text-[8px] font-black uppercase", p.adminStatus === 'Accepted' ? 'bg-green-500/10 text-green-400' : 'bg-white/5 text-white/40')}>{p.adminStatus}</span>
                                </div>
                                <p className="text-sm text-white/20 italic font-medium">"{p.description}"</p>
                            </div>
                            <div className="flex gap-4">
                                <button onClick={() => updateDoc(doc(db, 'projects', p.id), { adminStatus: 'Accepted' })} className="p-4 bg-green-500/10 text-green-400 border border-green-500/20 rounded-2xl hover:bg-green-500/20 transition-all"><Check size={20} /></button>
                                <button onClick={() => updateDoc(doc(db, 'projects', p.id), { adminStatus: 'Rejected' })} className="p-4 bg-red-500/10 text-red-400 border border-red-500/20 rounded-2xl hover:bg-red-500/20 transition-all"><X size={20} /></button>
                                <button onClick={() => deleteDoc(doc(db, 'projects', p.id))} className="p-4 bg-white/5 text-white/10 hover:text-red-400 border border-white/5 rounded-2xl transition-all"><Trash2 size={20} /></button>
                            </div>
                        </div>
                     ))}
                </div>
            )}

            {adminTab === 'jobs' && (
                <div className="grid md:grid-cols-2 gap-8">
                    {jobs.map(j => (
                        <div key={j.id} className="glass p-8 rounded-[3rem] border-white/5 space-y-6">
                            <div className="flex justify-between items-start">
                                <h4 className="text-2xl font-black uppercase tracking-tighter">{j.title}</h4>
                                <button onClick={() => deleteDoc(doc(db, 'jobs', j.id))} className="p-3 text-white/10 hover:text-red-400 transition-all"><Trash2 size={18} /></button>
                            </div>
                            <p className="text-sm text-white/40 italic">"{j.description}"</p>
                            <div className="flex flex-wrap gap-2">
                                {j.skillsRequired.map(s => <span key={s} className="px-4 py-1.5 bg-white/5 rounded-xl border border-white/10 text-[9px] font-black uppercase tracking-widest">{s}</span>)}
                            </div>
                        </div>
                    ))}
                    <button onClick={() => setShowJobForm(true)} className="glass p-8 rounded-[3rem] border border-dashed border-white/10 flex flex-col items-center justify-center gap-4 group hover:border-brand-neon hover:text-brand-neon transition-all">
                         <Plus size={32} />
                         <span className="text-[10px] font-black uppercase tracking-[0.3em]">Deploy New Signal</span>
                    </button>
                </div>
            )}

            {adminTab === 'users' && (
                <div className="grid gap-6">
                    {users.map(u => (
                        <div key={u.uid} className="glass p-8 rounded-[3rem] border-white/5 flex items-center justify-between">
                            <div className="flex items-center gap-6">
                                <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center font-black text-2xl text-brand-purple uppercase">{u.name?.[0] || 'U'}</div>
                                <div>
                                    <h4 className="text-xl font-black uppercase tracking-tight">{u.name || 'Anonymous Intelligence'}</h4>
                                    <p className="text-[10px] font-black text-brand-neon uppercase tracking-widest">{u.role}</p>
                                </div>
                            </div>
                            <button className="px-8 py-3 bg-white/5 hover:bg-white text-white/20 hover:text-black rounded-2xl transition-all border border-white/5 text-[9px] font-black uppercase tracking-widest">Audit Profile</button>
                        </div>
                    ))}
                </div>
            )}
        </motion.div>
      )}

      {showJobForm && <JobForm onClose={() => setShowJobForm(false)} />}
      {showPostModal && <PostCreationModal profile={profile} onClose={() => setShowPostModal(false)} />}
    </AnimatePresence>
  );
}

// ... (re-use job form logic etc)
function JobForm({ onClose }: { onClose: () => void }) {
  const [formData, setFormData] = useState({ title: '', description: '', category: 'AI', skills: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addDoc(collection(db, 'jobs'), {
        ...formData,
        skillsRequired: formData.skills.split(',').map(s => s.trim()),
        createdAt: new Date().toISOString()
      });
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
     <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-brand-bg/95 backdrop-blur-2xl">
       <div className="absolute inset-0" onClick={onClose} />
       <motion.div initial={{ y: 20 }} animate={{ y: 0 }} className="glass p-12 rounded-[4.5rem] w-full max-w-xl border-white/20 shadow-2xl relative">
          <h3 className="text-4xl font-black mb-10 uppercase tracking-tighter">Deploy Opportunity</h3>
          <form onSubmit={handleSubmit} className="space-y-8">
             <div className="space-y-2">
                <label className="text-[10px] uppercase font-black tracking-widest text-white/20 ml-1">Target Designation</label>
                <input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 text-sm font-black outline-none focus:border-brand-neon transition-all" />
             </div>
             <div className="space-y-2">
                <label className="text-[10px] uppercase font-black tracking-widest text-white/20 ml-1">Operational Protocol</label>
                <textarea required rows={4} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 text-sm font-black outline-none focus:border-brand-neon transition-all resize-none" />
             </div>
             <div className="space-y-2">
                <label className="text-[10px] uppercase font-black tracking-widest text-white/20 ml-1">Skill Matrix (CSV)</label>
                <input required value={formData.skills} onChange={e => setFormData({...formData, skills: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 text-sm font-black outline-none focus:border-brand-neon transition-all" />
             </div>
             <div className="flex gap-6 pt-6">
                <button type="button" onClick={onClose} className="flex-1 py-5 bg-white/5 hover:bg-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest">Abort</button>
                <button disabled={loading} type="submit" className="flex-1 py-5 bg-brand-neon text-black rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl">
                   {loading ? 'SEQUENCING...' : 'CONFIRM ENTRY'}
                </button>
             </div>
          </form>
       </motion.div>
     </motion.div>
  );
}
